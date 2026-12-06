import 'package:flutter_test/flutter_test.dart';
import 'package:fitapp/utils/youtube_utils.dart';

void main() {
  group('YouTubeUtils', () {
    test('getYouTubeId extracts ID from various formats', () {
      final testCases = {
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ': 'dQw4w9WgXcQ',
        'https://youtu.be/dQw4w9WgXcQ': 'dQw4w9WgXcQ',
        'https://www.youtube.com/shorts/dQw4w9WgXcQ': 'dQw4w9WgXcQ',
        'https://www.youtube.com/embed/dQw4w9WgXcQ': 'dQw4w9WgXcQ',
        'https://www.youtube.com/v/dQw4w9WgXcQ': 'dQw4w9WgXcQ',
        'https://www.youtube.com/live/dQw4w9WgXcQ': 'dQw4w9WgXcQ',
        'https://music.youtube.com/watch?v=dQw4w9WgXcQ': 'dQw4w9WgXcQ',
        'dQw4w9WgXcQ': 'dQw4w9WgXcQ',
        '  https://www.youtube.com/watch?v=dQw4w9WgXcQ  ': 'dQw4w9WgXcQ',
        'not a youtube link': null,
        '': null,
        null: null,
      };

      testCases.forEach((url, expected) {
        expect(YouTubeUtils.getYouTubeId(url), expected, reason: 'Failed for $url');
      });
    });

    test('getYouTubeId accepts additional valid forms', () {
      final testCases = {
        // http scheme is allowed.
        'http://www.youtube.com/watch?v=dQw4w9WgXcQ': 'dQw4w9WgXcQ',
        'http://youtu.be/dQw4w9WgXcQ': 'dQw4w9WgXcQ',
        // Apex and mobile hosts.
        'https://youtube.com/watch?v=dQw4w9WgXcQ': 'dQw4w9WgXcQ',
        'https://m.youtube.com/watch?v=dQw4w9WgXcQ': 'dQw4w9WgXcQ',
        // Extra query parameters do not affect extraction.
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s': 'dQw4w9WgXcQ',
        'https://youtu.be/dQw4w9WgXcQ?t=42': 'dQw4w9WgXcQ',
        // IDs may contain '-' and '_'.
        'https://www.youtube.com/watch?v=a1-2_3B4c5D': 'a1-2_3B4c5D',
        'a1-2_3B4c5D': 'a1-2_3B4c5D',
        // Whitespace around a bare ID.
        '  dQw4w9WgXcQ  ': 'dQw4w9WgXcQ',
      };

      testCases.forEach((url, expected) {
        expect(YouTubeUtils.getYouTubeId(url), expected, reason: 'Failed for $url');
      });
    });

    test('getYouTubeId rejects off-host and look-alike hosts', () {
      final testCases = <String?>[
        'https://example.com/shorts/dQw4w9WgXcQ',
        'https://example.com/watch?v=dQw4w9WgXcQ',
        'https://youtube.com.example.org/embed/dQw4w9WgXcQ',
        'https://www.youtube.com.example.org/watch?v=dQw4w9WgXcQ',
        'https://notyoutube.com/watch?v=dQw4w9WgXcQ',
        'https://fakeyoutu.be/dQw4w9WgXcQ',
        'https://vimeo.com/dQw4w9WgXcQ',
        'example.com/shorts/dQw4w9WgXcQ',
      ];

      for (final url in testCases) {
        expect(YouTubeUtils.getYouTubeId(url), isNull, reason: 'Should reject $url');
        expect(YouTubeUtils.isYouTubeUrl(url), isFalse, reason: 'Should reject $url');
      }
    });

    test('getYouTubeId rejects unsupported schemes', () {
      final testCases = <String?>[
        'ftp://www.youtube.com/watch?v=dQw4w9WgXcQ',
        'javascript://www.youtube.com/watch?v=dQw4w9WgXcQ',
        'file:///www.youtube.com/watch?v=dQw4w9WgXcQ',
      ];

      for (final url in testCases) {
        expect(YouTubeUtils.getYouTubeId(url), isNull, reason: 'Should reject $url');
      }
    });

    test('getYouTubeId rejects malformed video IDs', () {
      final testCases = <String?>[
        // Invalid characters in a bare ID.
        '!!!!!!!!!!!',
        'dQw4w9WgXc%',
        // Wrong length bare IDs.
        'dQw4w9WgXc',
        'dQw4w9WgXcQQ',
        // Invalid characters in URL-extracted IDs.
        'https://www.youtube.com/watch?v=!!!!!!!!!!!',
        'https://www.youtube.com/shorts/!!!!!!!!!!!',
        'https://youtu.be/!!!!!!!!!!!',
        // Wrong length URL-extracted IDs.
        'https://www.youtube.com/watch?v=dQw4w9WgXc',
        'https://www.youtube.com/watch?v=dQw4w9WgXcQQ',
        'https://www.youtube.com/embed/dQw4w9WgXc',
        'https://youtu.be/dQw4w9WgXcQQ',
        // Missing IDs.
        'https://www.youtube.com/watch?v=',
        'https://www.youtube.com/shorts/',
        'https://youtu.be/',
        // Whitespace-only input.
        '   ',
      ];

      for (final url in testCases) {
        expect(YouTubeUtils.getYouTubeId(url), isNull, reason: 'Should reject $url');
      }
    });

    test('isYouTubeUrl agrees with getYouTubeId', () {
      final testCases = {
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ': true,
        'https://youtu.be/dQw4w9WgXcQ': true,
        'dQw4w9WgXcQ': true,
        'https://example.com/shorts/dQw4w9WgXcQ': false,
        'not a youtube link': false,
        '': false,
        null: false,
      };

      testCases.forEach((url, expected) {
        expect(YouTubeUtils.isYouTubeUrl(url), expected, reason: 'Failed for $url');
        expect(YouTubeUtils.isYouTubeUrl(url),
            YouTubeUtils.getYouTubeId(url) != null,
            reason: 'isYouTubeUrl/getYouTubeId disagree for $url');
      });
    });

    test('normalizeUrl returns canonical URL', () {
      final testCases = {
        'https://youtu.be/dQw4w9WgXcQ': 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        'https://www.youtube.com/shorts/dQw4w9WgXcQ': 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        'dQw4w9WgXcQ': 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        'not a youtube link': 'not a youtube link',
        // Rejected inputs are preserved unchanged, never canonicalised.
        'https://example.com/shorts/dQw4w9WgXcQ':
            'https://example.com/shorts/dQw4w9WgXcQ',
        'https://www.youtube.com/watch?v=!!!!!!!!!!!':
            'https://www.youtube.com/watch?v=!!!!!!!!!!!',
      };

      testCases.forEach((url, expected) {
        expect(YouTubeUtils.normalizeUrl(url), expected, reason: 'Failed for $url');
      });
    });
  });
}
