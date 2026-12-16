using System.Collections.Generic;

namespace Jellyfin.Plugin.StudioHubsEnhanced.Model;

/// <summary>
/// Represents a configurable studio hub card on the Jellyfin home screen.
/// </summary>
public class StudioItem
{
    /// Gets or sets the unique identifier for this studio entry.
    public string Id { get; set; } = string.Empty;

    /// Gets or sets the display name of the studio, used for Jellyfin metadata matching.
    public string Name { get; set; } = string.Empty;

    /// Gets or sets alternative studio names used to match items in the Jellyfin library.
    public List<string> Aliases { get; set; } = new();

    /// Gets or sets the URL or embedded resource path to the studio logo image.
    public string? LogoUrl { get; set; }

    /// Gets or sets the URL or embedded resource path to the hover preview video.
    public string? VideoUrl { get; set; }

    /// Gets or sets a value indicating whether this studio card is displayed on the home screen.
    public bool IsEnabled { get; set; } = true;

    /// Gets or sets a value indicating whether this entry is one of the built-in default studios.
    public bool IsDefault { get; set; } = false;

    /// Gets or sets the sort order index of this studio card.
    public int Order { get; set; } = 0;
}
