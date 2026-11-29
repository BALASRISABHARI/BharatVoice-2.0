import 'package:flutter_test/flutter_test.dart';
import 'package:mobile_app/main.dart';

void main() {
  testWidgets('BharatVoiceApp renders without crashing', (WidgetTester tester) async {
    await tester.pumpWidget(const BharatVoiceApp());
    expect(find.text('🇮🇳 BharatVoice'), findsOneWidget);
  });
}
