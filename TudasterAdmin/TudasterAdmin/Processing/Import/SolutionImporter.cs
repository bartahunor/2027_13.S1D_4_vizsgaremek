using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Text.RegularExpressions;
using TudasterAdmin.Models;
using TudasterAdmin.Services;

namespace TudasterAdmin.Processing.Import
{
    internal record SolutionImportResult(int Applied, int WithWarnings, List<string> Unmatched);

    internal static class SolutionImporter
    {
        public static async Task<SolutionImportResult> ImportAsync(
            GeminiService gemini, DraftExam exam, byte[] keyPdf,
            DraftTask? only = null, bool overwrite = false, CancellationToken ct = default)
        {
            var targets = only != null ? new List<DraftTask> { only } : exam.Tasks.ToList();
            var ai = await gemini.ParseSolutionsAsync(keyPdf, exam, targets, ct);

            // 1) Az útmutató tényleg ehhez a feladatlaphoz tartozik-e
            var mismatch = new List<string>();
            if (ai.Year.HasValue && exam.Year.HasValue && ai.Year != exam.Year)
                mismatch.Add($"év: útmutató {ai.Year}, draft {exam.Year}");
            if (!string.IsNullOrWhiteSpace(ai.Level) && !string.IsNullOrWhiteSpace(exam.Level)
                && Norm(exam.Level).Substring(0, 3) != Norm(ai.Level).Substring(0, Math.Min(3, Norm(ai.Level).Length)))
                mismatch.Add($"szint: útmutató {ai.Level}, draft {exam.Level}");
            if (!string.IsNullOrWhiteSpace(ai.Subject) && !string.IsNullOrWhiteSpace(exam.Subject)
                && !Norm(exam.Subject).Contains(Norm(ai.Subject)) && !Norm(ai.Subject).Contains(Norm(exam.Subject)))
                mismatch.Add($"tantárgy: útmutató {ai.Subject}, draft {exam.Subject}");

            if (mismatch.Count > 0)
                throw new InvalidOperationException(
                    "Az útmutató nem ehhez a feladatlaphoz tartozik: " + string.Join("; ", mismatch));

            // 2) Párosítás feladat + rész alapján
            int applied = 0, withWarn = 0;
            var unmatched = new List<string>();
            var tableDone = new HashSet<DraftTask>();
            var tableSkipped = new HashSet<DraftTask>();
            var tableFilled = new Dictionary<DraftTask, int>();

            foreach (var s in ai.Solutions)
            {
                string part = (s.Part ?? "").Trim().TrimEnd(')', '.').ToLowerInvariant();
                var candidates = targets.Where(t => t.Number == s.Number).ToList();
                var warnings = new List<string>();

                // Külön, nem táblázatos sor ezzel a részjellel (pl. d)
                var ownPart = part.Length > 0
                    ? candidates.FirstOrDefault(t => t.TypeName != "tablazatos_feladat"
                                                     && (t.PartLabel ?? "").ToLowerInvariant() == part)
                    : null;

                // Táblázatos feladat: a sorszám számít, az a/b/c részek is ide kerülnek
                var tableTask = ownPart == null
                    ? candidates.FirstOrDefault(t => t.TypeName == "tablazatos_feladat")
                    : null;

                if (tableTask != null)
                {
                    if (tableSkipped.Contains(tableTask)) continue;

                    if (tableDone.Add(tableTask))
                    {
                        bool hasFilled = tableTask.TableCells
                            .Any(c => !c.Visible && !string.IsNullOrWhiteSpace(c.Value));
                        if (!overwrite && hasFilled)
                        {
                            tableDone.Remove(tableTask);
                            tableSkipped.Add(tableTask);
                            continue;
                        }
                        tableTask.Warnings.RemoveAll(w => w.StartsWith("Megoldás:"));
                        tableFilled[tableTask] = 0;
                        applied++;
                    }

                    if (!s.Matches)
                        warnings.Add("Megoldás: a modell nem biztos a párosításban" + (s.Note != null ? ": " + s.Note : "."));
                    if (part.Length == 0 && s.Points.HasValue && tableTask.Points.HasValue && s.Points != tableTask.Points)
                        warnings.Add($"Megoldás: pontszám eltér (útmutató {s.Points}, draft {tableTask.Points}).");

                    foreach (var c in s.Cells)
                    {
                        if (string.IsNullOrWhiteSpace(c.Value)) continue;

                        // kitöltendő = rejtett vagy üres cella
                        var cell = tableTask.TableCells.FirstOrDefault(x =>
                            x.Row == c.Row && x.Column == c.Column
                            && (!x.Visible || string.IsNullOrWhiteSpace(x.Value)));

                        if (cell != null)
                        {
                            cell.Value = CleanCell(c.Value);
                            cell.Visible = false;
                            tableFilled[tableTask]++;
                        }
                        else
                        {
                            warnings.Add($"Megoldás: a(z) ({c.Row},{c.Column}) cella nem kitöltendő a táblázatban.");
                        }
                    }

                    if (!string.IsNullOrWhiteSpace(s.Solution))
                        tableTask.Solution = string.IsNullOrWhiteSpace(tableTask.Solution)
                            ? s.Solution.Trim()
                            : tableTask.Solution + "\n" + s.Solution.Trim();
                    if (!string.IsNullOrWhiteSpace(s.KeyHint) && string.IsNullOrWhiteSpace(tableTask.SolutionHint))
                        tableTask.SolutionHint = s.KeyHint.Trim();

                    tableTask.Warnings.AddRange(warnings);
                    continue;
                }

                DraftTask? task = ownPart
                    ?? candidates.FirstOrDefault(t => (t.PartLabel ?? "").ToLowerInvariant() == part);

                if (task == null && candidates.Count == 1)
                {
                    task = candidates[0];
                    warnings.Add("Megoldás: a részjel nem egyezett, a feladatszám alapján párosítva.");
                }
                if (task == null)
                {
                    unmatched.Add($"{s.Number}{(part.Length > 0 ? "." + part : "")}");
                    continue;
                }

                if (!overwrite && (task.CorrectAnswers.Count > 0 || !string.IsNullOrWhiteSpace(task.Solution)))
                    continue;

                // 3) Ellenőrzések
                if (!s.Matches)
                    warnings.Add("Megoldás: a modell nem biztos a párosításban" + (s.Note != null ? ": " + s.Note : "."));
                if (s.Points.HasValue && task.Points.HasValue && s.Points != task.Points)
                    warnings.Add($"Megoldás: pontszám eltér (útmutató {s.Points}, draft {task.Points}).");
                warnings.AddRange(ValidateAnswers(task, s.CorrectAnswers));

                task.CorrectAnswers = s.CorrectAnswers.Select(a => a.Trim()).Where(a => a.Length > 0).ToList();
                task.Solution = s.Solution.Trim();
                task.SolutionHint = s.KeyHint.Trim();

                task.Warnings.RemoveAll(w => w.StartsWith("Megoldás:"));
                task.Warnings.AddRange(warnings);
                if (warnings.Count > 0) { task.NeedsReview = true; task.Approved = false; withWarn++; }
                applied++;
            }

            // A táblázatos feladatok utólagos ellenőrzése
            foreach (var t in tableDone)
            {
                if (tableFilled.TryGetValue(t, out int filled) && filled == 0)
                    t.Warnings.Add("Megoldás: a modell nem adott cellaértéket a táblázathoz.");

                int empty = t.TableCells.Count(c => !c.Visible && string.IsNullOrWhiteSpace(c.Value));
                if (empty > 0)
                    t.Warnings.Add($"Megoldás: {empty} kitöltendő cellához nem jött érték az útmutatóból.");

                if (t.Warnings.Any(w => w.StartsWith("Megoldás:")))
                {
                    t.NeedsReview = true;
                    t.Approved = false;
                    withWarn++;
                }
            }

            exam.UpdatedUtc = DateTime.UtcNow;
            return new SolutionImportResult(applied, withWarn, unmatched);
        }

        private static List<string> ValidateAnswers(DraftTask t, List<string> answers)
        {
            var w = new List<string>();
            bool choice = t.TypeName is "tobb_opcio" or "tobb_valasz" or "sorba_rendezos";

            if (t.TypeName == "tablazatos_feladat") return w;
            if (answers.Count == 0) { w.Add("Megoldás: nincs helyes válasz megadva."); return w; }

            if (choice)
            {
                foreach (var a in answers)
                {
                    if (!int.TryParse(a.Trim().TrimEnd('.'), out int n) || n < 1 || t.Options.Count > 0 && n > t.Options.Count)
                        w.Add($"Megoldás: érvénytelen válaszsorszám: \"{a}\" ({t.Options.Count} lehetőség van).");
                }
                if (t.TypeName == "tobb_opcio" && answers.Count != 1)
                    w.Add($"Megoldás: tobb_opcio típusnál 1 helyes válasz kell, itt {answers.Count} van.");
                if (t.TypeName == "sorba_rendezos" && t.Options.Count > 0 && answers.Count != t.Options.Count)
                    w.Add($"Megoldás: a sorrendben {answers.Count} elem van, a feladatban {t.Options.Count}.");
            }
            return w;
        }

        // Csak maga a megoldás marad: nincs [] és záró pont, több megoldás "/" jellel
        private static string CleanCell(string value)
        {
            var parts = (value ?? "")
                .Split(new[] { '/', ';' }, StringSplitOptions.RemoveEmptyEntries)
                .Select(p => p.Trim())
                .Select(p => p.Length >= 2 && p.StartsWith("[") && p.EndsWith("]")
                    ? p.Substring(1, p.Length - 2).Trim()
                    : p)
                // záró pont levágása, de a rövidítések (pl. "Kr. e.") megmaradnak
                .Select(p => p.EndsWith(".") && p.Count(ch => ch == '.') == 1
                    ? p.TrimEnd('.').Trim()
                    : p)
                .Select(p => Regex.IsMatch(p, @"^\d+\)$") ? p.TrimEnd(')') : p)
                .Where(p => p.Length > 0);

            return string.Join("/", parts);
        }

        private static string Norm(string s)
        {
            var sb = new StringBuilder();
            foreach (char c in s ?? "")
                if (char.IsLetterOrDigit(c)) sb.Append(char.ToLowerInvariant(c));
            return sb.ToString();
        }
    }
}