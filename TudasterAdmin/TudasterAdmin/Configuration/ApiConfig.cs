using Microsoft.Extensions.Configuration;

namespace TudasterAdmin.Configuration
{
    // ================================
    // Közös API beállítások
    // ================================
    // Egyetlen helyen tartjuk a backend URL-t, hogy LoginWindow és
    // MainWindow (és a jövőbeli ablakok) is ugyanazt használják.
    public static class ApiConfig
    {
        // A profilroutes.js / adminroutes.js mountolási helye a szervereden,
        // pl. app.use('/api/admin', adminRoutes) esetén '.../api'.
        public const string BackendApiUrl = "https://tudaster.up.railway.app/api";

        // User secrets + környezeti változók (VS nélkül, exe-ből is működik)
        public static IConfiguration Config { get; } = new ConfigurationBuilder()
            .AddUserSecrets(typeof(ApiConfig).Assembly, optional: true)
            .AddEnvironmentVariables()
            .Build();
    }
}