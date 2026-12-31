using System;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;

namespace TudasterAdmin
{
    public static class SessionStore
    {
        private static readonly HttpClient _http = new HttpClient();
        private static readonly SemaphoreSlim _lock = new SemaphoreSlim(1, 1);
        private static DateTime _expiresAtUtc;

        public static string AccessToken { get; private set; }
        public static string RefreshToken { get; private set; }
        public static string UserId { get; private set; }
        public static string UserEmail { get; private set; }

        public static void Set(SupabaseAuthResponse auth)
        {
            AccessToken = auth.AccessToken;
            RefreshToken = auth.RefreshToken;
            _expiresAtUtc = DateTime.UtcNow.AddSeconds(auth.ExpiresIn);
            UserId = auth.User?.Id;
            UserEmail = auth.User?.Email;
        }

        public static void Clear()
        {
            AccessToken = RefreshToken = UserId = UserEmail = null;
            _expiresAtUtc = default;
        }

        // Minden backend hívás előtt ezt kell meghívni.
        public static async Task<string> GetValidAccessTokenAsync()
        {
            // Egyszerre csak egy frissítés fusson: a refresh token egyszer használatos.
            await _lock.WaitAsync();
            try
            {
                if (RefreshToken == null)
                    throw new InvalidOperationException("Jelentkezz be újra.");

                // 1 perc ráhagyással még érvényes
                if (DateTime.UtcNow < _expiresAtUtc.AddMinutes(-1))
                    return AccessToken;

                string url = $"{LoginWindow.SupabaseUrl}/auth/v1/token?grant_type=refresh_token";
                using var request = new HttpRequestMessage(HttpMethod.Post, url)
                {
                    Content = new StringContent(
                        JsonSerializer.Serialize(new { refresh_token = RefreshToken }),
                        Encoding.UTF8, "application/json")
                };
                request.Headers.Add("apikey", LoginWindow.SupabaseAnonKey);

                using var response = await _http.SendAsync(request);
                string body = await response.Content.ReadAsStringAsync();

                if (!response.IsSuccessStatusCode)
                    throw new InvalidOperationException(
                        $"A munkamenet frissítése sikertelen ({(int)response.StatusCode}). Jelentkezz be újra.");

                Set(JsonSerializer.Deserialize<SupabaseAuthResponse>(body));
                return AccessToken;
            }
            finally
            {
                _lock.Release();
            }
        }
    }
}