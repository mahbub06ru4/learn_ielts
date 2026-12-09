import 'package:flutter/material.dart';

import 'services.dart';
import 'theme.dart';

/// White rounded card used everywhere.
class SoftCard extends StatelessWidget {
  const SoftCard({
    super.key,
    required this.child,
    this.onTap,
    this.color,
    this.borderColor,
    this.padding = const EdgeInsets.all(16),
    this.margin = EdgeInsets.zero,
  });

  final Widget child;
  final VoidCallback? onTap;
  final Color? color;
  final Color? borderColor;
  final EdgeInsets padding;
  final EdgeInsets margin;

  @override
  Widget build(BuildContext context) {
    final box = Container(
      padding: padding,
      decoration: BoxDecoration(
        color: color ?? AppColors.card,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: borderColor ?? const Color(0xFFE3E6F8)),
        boxShadow: const [
          BoxShadow(
            color: Color(0x0F1B2140),
            blurRadius: 12,
            offset: Offset(0, 4),
          ),
        ],
      ),
      child: child,
    );
    return Padding(
      padding: margin,
      child: onTap == null
          ? box
          : Material(
              color: Colors.transparent,
              child: InkWell(
                borderRadius: BorderRadius.circular(20),
                onTap: onTap,
                child: box,
              ),
            ),
    );
  }
}

class Pill extends StatelessWidget {
  const Pill(this.text, {super.key, this.color = AppColors.primary, this.icon});
  final String text;
  final Color color;
  final String? icon;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.12),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Text(
        icon == null ? text : '$icon $text',
        style: TextStyle(
          color: color,
          fontWeight: FontWeight.w800,
          fontSize: 12.5,
        ),
      ),
    );
  }
}

class ThickBar extends StatelessWidget {
  const ThickBar({
    super.key,
    required this.value,
    this.color = AppColors.primary,
    this.height = 10,
  });
  final double value;
  final Color color;
  final double height;

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(height),
      child: LinearProgressIndicator(
        value: value.clamp(0, 1),
        minHeight: height,
        color: color,
        backgroundColor: color.withValues(alpha: 0.15),
      ),
    );
  }
}

class SectionTitle extends StatelessWidget {
  const SectionTitle(this.text, {super.key, this.trailing});
  final String text;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(4, 18, 4, 8),
      child: Row(
        children: [
          Expanded(
            child: Text(text, style: Theme.of(context).textTheme.titleLarge),
          ),
          ?trailing,
        ],
      ),
    );
  }
}

/// Bangla help text, hidden when the learner turned it off in Settings.
class Bn extends StatelessWidget {
  const Bn(this.text, {super.key, this.style, this.align});
  final String text;
  final TextStyle? style;
  final TextAlign? align;

  @override
  Widget build(BuildContext context) {
    if (!progress.showBangla || text.isEmpty) return const SizedBox.shrink();
    return Text(
      text,
      textAlign: align,
      style: const TextStyle(
        fontFamily: kBanglaFont,
        color: AppColors.inkSoft,
        fontSize: 15,
        height: 1.4,
      ).merge(style),
    );
  }
}

/// A round button that reads [text] aloud.
class SpeakButton extends StatefulWidget {
  const SpeakButton(
    this.text, {
    super.key,
    this.slow = false,
    this.color = AppColors.primary,
    this.size = 44,
    this.pitch = 1.0,
  });
  final String text;
  final bool slow;
  final Color color;
  final double size;
  final double pitch;

  @override
  State<SpeakButton> createState() => _SpeakButtonState();
}

class _SpeakButtonState extends State<SpeakButton> {
  bool _playing = false;

  Future<void> _tap() async {
    if (_playing) {
      await speech.stop();
      if (mounted) setState(() => _playing = false);
      return;
    }
    if (!speech.available) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text(
            'No text-to-speech voice found. Install "Speech Services by Google" '
            'in Play Store settings.',
          ),
        ),
      );
      return;
    }
    setState(() => _playing = true);
    await speech.speak(
      widget.text,
      rate: widget.slow ? 0.3 : progress.speechRate,
      pitch: widget.pitch,
    );
    if (mounted) setState(() => _playing = false);
  }

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      label: widget.slow ? 'Listen slowly' : 'Listen',
      child: InkWell(
        customBorder: const CircleBorder(),
        onTap: _tap,
        child: Container(
          width: widget.size,
          height: widget.size,
          decoration: BoxDecoration(
            color: widget.color.withValues(alpha: _playing ? 0.25 : 0.12),
            shape: BoxShape.circle,
          ),
          child: Icon(
            _playing
                ? Icons.stop_rounded
                : widget.slow
                ? Icons.slow_motion_video_rounded
                : Icons.volume_up_rounded,
            color: widget.color,
            size: widget.size * 0.55,
          ),
        ),
      ),
    );
  }
}

/// Header row with a title, an optional subtitle and a coloured emoji badge.
class ModuleHeader extends StatelessWidget {
  const ModuleHeader({
    super.key,
    required this.emoji,
    required this.title,
    required this.subtitle,
    required this.color,
  });
  final String emoji;
  final String title;
  final String subtitle;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [color, Color.lerp(color, Colors.black, 0.25)!],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(24),
      ),
      child: Row(
        children: [
          Text(emoji, style: const TextStyle(fontSize: 44)),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                    fontFamily: kDisplayFont,
                    color: Colors.white,
                    fontSize: 22,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  subtitle,
                  style: const TextStyle(color: Colors.white, height: 1.3),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// A list tile card with an emoji, title, subtitle and an optional badge.
class MenuCard extends StatelessWidget {
  const MenuCard({
    super.key,
    required this.emoji,
    required this.title,
    required this.subtitle,
    required this.onTap,
    this.color = AppColors.primary,
    this.trailing,
  });
  final String emoji;
  final String title;
  final String subtitle;
  final VoidCallback onTap;
  final Color color;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    return SoftCard(
      onTap: onTap,
      margin: const EdgeInsets.only(bottom: 10),
      child: Row(
        children: [
          Container(
            width: 52,
            height: 52,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: color.withValues(alpha: 0.12),
              borderRadius: BorderRadius.circular(16),
            ),
            child: Text(emoji, style: const TextStyle(fontSize: 26)),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 2),
                Text(
                  subtitle,
                  style: const TextStyle(
                    color: AppColors.inkSoft,
                    fontSize: 13.5,
                  ),
                ),
              ],
            ),
          ),
          trailing ??
              const Icon(Icons.chevron_right_rounded, color: AppColors.inkSoft),
        ],
      ),
    );
  }
}
