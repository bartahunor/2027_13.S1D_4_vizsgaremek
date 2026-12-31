using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using System.Windows.Xps;
using TudasterAdmin.Configuration;

namespace TudasterAdmin.Services
{
    public class BackendClient
    {
        private const string RoutePrefix = "adminroutes";

        public static BackendClient Default { get; } = new(new HttpClient());

        private static readonly JsonSerializerOptions JsonOptions = new()
        {
            PropertyNameCaseInsensitive = true
        };

        private readonly HttpClient _httpClient;

        public BackendClient(HttpClient httpClient)
        {
            _httpClient = httpClient;
        }

        public Task<T> GetAsync<T>(string path)
        => SendAsync<T>(HttpMethod.Get, path, null);

        public Task<T> PostAsync<T>(string path, object body)
            => SendAsync<T>(HttpMethod.Post, path, body);

        private async Task<T> SendAsync<T>(HttpMethod method, string path, object? body)
        {
            string url = $"{ApiConfig.BackendApiUrl}/{RoutePrefix}/{path}";

            using var request = new HttpRequestMessage(method, url);
            string token;
            try
            {
                token = await SessionStore.GetValidAccessTokenAsync();
            }
            catch (InvalidOperationException ex)
            {
                // Így ugyanúgy kezelődik, mint a backend 401-es válasza.
                throw new ApiException(401, ex.Message);
            }
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);

            if (body is not null)
            {
                request.Content = new StringContent(
                    JsonSerializer.Serialize(body),
                    Encoding.UTF8,
                    "application/json");
            }

            HttpResponseMessage response = await _httpClient.SendAsync(request);
            string responseBody = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new ApiException((int)response.StatusCode, ExtractErrorMessage(responseBody, response));
            }

            return JsonSerializer.Deserialize<T>(responseBody, JsonOptions)
                ?? throw new ApiException((int)response.StatusCode, "A backend üres választ adott vissza.");
        }

        // A szerver hibái { "error": "..." } formátumúak, ebből a szöveget adjuk vissza.
        private static string ExtractErrorMessage(string responseBody, HttpResponseMessage response)
        {
            try
            {
                using var doc = JsonDocument.Parse(responseBody);
                if (doc.RootElement.TryGetProperty("error", out var error) &&
                    error.ValueKind == JsonValueKind.String)
                {
                    return error.GetString() ?? "Ismeretlen hiba.";
                }
            }
            catch (JsonException)
            {
                // nem JSON válasz, lejjebb a fallback
            }

            return $"A kérés sikertelen ({(int)response.StatusCode} {response.ReasonPhrase}).";
        }
    }

    public class ApiException : Exception
    {
        public int StatusCode { get; }

        public ApiException(int statusCode, string message) : base(message)
        {
            StatusCode = statusCode;
        }
    }

    // A /newtasktype, /newsubject és /newtopic válasza: { "id": 5 }
    public class CreatedResponse
    {
        public int Id { get; set; }
    }
}
