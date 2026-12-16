using System.Text.Json.Serialization;

namespace Jellyfin.Plugin.StudioHubsEnhanced.Model;

/// <summary>
/// Payload model received from the FileTransformation plugin when patching web resources.
/// </summary>
public class PatchRequestPayload
{
    /// <summary>
    /// Gets or sets the original file contents to be transformed.
    /// </summary>
    [JsonPropertyName("contents")]
    public string? Contents { get; set; }
}
