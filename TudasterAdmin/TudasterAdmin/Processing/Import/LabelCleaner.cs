using System.Text.RegularExpressions;

namespace TudasterAdmin.Processing.Import
{
    internal static class LabelCleaner
    {
        // "a) ", "(b) ", "A) ", "1) " az elején. A "1." és "A." alakot szándékosan nem
        // vágjuk le, mert "1914. június" vagy "I. Lajos" szöveget tönkretenné.
        private static readonly Regex Prefix = new(
            @"^\s*(?:\(\s*[A-Za-z]\s*\)|[A-Za-z]\)|\d{1,2}\))\s*",
            RegexOptions.Compiled);

        public static string Clean(string? text)
            => string.IsNullOrEmpty(text) ? "" : Prefix.Replace(text, "", 1).Trim();
    }
}