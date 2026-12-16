using System;
using System.Text;
using Jellyfin.Plugin.StudioHubsEnhanced.Model;

namespace Jellyfin.Plugin.StudioHubsEnhanced.Helpers;

/// <summary>
/// Callback handlers for the FileTransformation plugin to inject StudioHubsEnhanced assets dynamically.
/// </summary>
public static class TransformationPatches
{
    /// <summary>
    /// Patches Jellyfin's index.html response to include the StudioHubsEnhanced script and stylesheet.
    /// </summary>
    /// <param name="payload">The transformation payload containing the original index.html contents.</param>
    /// <returns>The patched HTML string, or the original contents if the plugin is disabled or an error occurs.</returns>
    public static string IndexHtml(PatchRequestPayload payload)
    {
        string? originalContents = payload?.Contents;
        
        if (string.IsNullOrEmpty(originalContents))
        {
            return originalContents ?? string.Empty;
        }

        try
        {
            if (StudioHubsEnhancedPlugin.Instance?.Configuration?.IsEnabled != true)
            {
                return originalContents;
            }

            var builder = new StringBuilder(originalContents);

            if (!originalContents.Contains(ScriptInjector.ScriptTag, StringComparison.OrdinalIgnoreCase))
            {
                var scriptIndex = originalContents.LastIndexOf(ScriptInjector.ScriptMarker, StringComparison.OrdinalIgnoreCase);
                if (scriptIndex != -1)
                {
                    builder.Insert(scriptIndex, ScriptInjector.ScriptTag + Environment.NewLine);
                }
            }

            if (!originalContents.Contains(ScriptInjector.CssTag, StringComparison.OrdinalIgnoreCase))
            {
                var cssIndex = originalContents.LastIndexOf(ScriptInjector.CssMarker, StringComparison.OrdinalIgnoreCase);
                if (cssIndex != -1)
                {
                    builder.Insert(cssIndex, ScriptInjector.CssTag + Environment.NewLine);
                }
            }

            return builder.ToString();
        }
        catch
        {
            return originalContents;
        }
    }
}
