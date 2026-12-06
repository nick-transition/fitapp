class YouTubeUtils {
  /// Extracts the YouTube video ID from various YouTube URL formats.
  ///
  /// Supports:
  /// - https://www.youtube.com/watch?v=VIDEO_ID
  /// - https://youtu.be/VIDEO_ID
  /// - https://www.youtube.com/shorts/VIDEO_ID
  /// - https://www.youtube.com/embed/VIDEO_ID
  /// - https://www.youtube.com/v/VIDEO_ID
  /// - https://www.youtube.com/live/VIDEO_ID
  /// - https://music.youtube.com/watch?v=VIDEO_ID
  /// - A bare 11-character video ID
  ///
  /// Only http/https URLs whose host is exactly one of the known YouTube
  /// hosts are recognised. Look-alike hosts (e.g. `youtube.com.example.org`
  /// or `example.com`), unsupported schemes, and IDs that are not exactly
  /// 11 characters from `[A-Za-z0-9_-]` are rejected.
  static final RegExp _videoIdPattern = RegExp(r'^[A-Za-z0-9_-]{11}$');

  /// Hosts that serve watch pages with path- or query-based IDs.
  static const Set<String> _youtubeHosts = {
    'youtube.com',
    'www.youtube.com',
    'm.youtube.com',
    'music.youtube.com',
  };

  /// Hosts that serve short links whose first path segment is the ID.
  static const Set<String> _shortHosts = {
    'youtu.be',
    'www.youtu.be',
  };

  static bool _isValidId(String? candidate) =>
      candidate != null && _videoIdPattern.hasMatch(candidate);

  static String? getYouTubeId(String? url) {
    if (url == null) return null;

    final cleanUrl = url.trim();
    if (cleanUrl.isEmpty) return null;

    // Bare video ID: no URL structure, exactly 11 valid characters.
    if (!cleanUrl.contains('/') && !cleanUrl.contains('?')) {
      return _isValidId(cleanUrl) ? cleanUrl : null;
    }

    try {
      var uri = Uri.tryParse(cleanUrl);
      if (uri == null) return null;

      // Scheme-less input is only accepted when it starts with a known
      // YouTube host (e.g. "www.youtube.com/watch?v=..."); it is then
      // treated as https. Anything else without a scheme is rejected.
      if (!uri.hasScheme) {
        final hostCandidate = cleanUrl.split('/').first.split('?').first;
        if (!_youtubeHosts.contains(hostCandidate.toLowerCase()) &&
            !_shortHosts.contains(hostCandidate.toLowerCase())) {
          return null;
        }
        uri = Uri.tryParse('https://$cleanUrl');
        if (uri == null) return null;
      }

      if (uri.scheme != 'http' && uri.scheme != 'https') return null;

      final host = uri.host.toLowerCase();

      // Short links: the ID is the first path segment.
      if (_shortHosts.contains(host)) {
        if (uri.pathSegments.isEmpty) return null;
        final candidate = uri.pathSegments.first;
        return _isValidId(candidate) ? candidate : null;
      }

      // Any other host — including look-alikes such as
      // youtube.com.example.org — is not a YouTube URL.
      if (!_youtubeHosts.contains(host)) return null;

      // Path-based IDs: /shorts/ID, /live/ID, /v/ID, /embed/ID
      if (uri.pathSegments.length >= 2) {
        const segments = ['shorts', 'live', 'v', 'embed'];
        if (segments.contains(uri.pathSegments.first)) {
          final candidate = uri.pathSegments[1];
          return _isValidId(candidate) ? candidate : null;
        }
      }

      // Query-based IDs: /watch?v=ID (also covers music.youtube.com).
      if (uri.queryParameters.containsKey('v')) {
        final candidate = uri.queryParameters['v'];
        return _isValidId(candidate) ? candidate : null;
      }

      return null;
    } catch (_) {
      return null;
    }
  }

  /// Returns a canonical YouTube URL for a given URL or ID.
  static String? normalizeUrl(String? url) {
    if (url == null || url.isEmpty) return url;
    final id = getYouTubeId(url);
    if (id == null) return url;
    return 'https://www.youtube.com/watch?v=$id';
  }

  /// Checks if a URL is a YouTube URL.
  static bool isYouTubeUrl(String? url) {
    return getYouTubeId(url) != null;
  }
}
