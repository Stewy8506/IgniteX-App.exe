import type { SlideDef } from './types';

export const slidesPart3: SlideDef[] = [
  // SLIDE 13: BUILD A SCREEN — TIMER SCREEN FROM SCRATCH
  {
    id: 'build-timer-screen',
    actIndex: 3,
    actLabel: '03 / BUILD A SCREEN',
    title: 'Build a Timer Screen from Scratch',
    steps: 4,
    notes:
      'Hands-on time! Have everyone build this Timer Screen in React Native / Expo. Demo the working phone mockup on the right (Start / Pause / Lap / Reset) and unlock the 4 steps one by one.',
    render() {
      return `
        <div class="slide">
          <div class="slide-head">
            <div>
              <div class="kicker">HANDS-ON CHALLENGE</div>
              <h2 class="title">Build a <span class="hl-teal">Timer Screen</span> from Scratch</h2>
              <p class="subtitle">Open Expo / React Native — build the live working screen on the right in 4 clean steps.</p>
            </div>
            <span class="badge yellow">LIVE CODING · 15 MIN</span>
          </div>

          <div class="grid-2-wide">
            <div class="col">
              <div class="card" data-step="1">
                <div class="between"><span class="badge blue">01 · UI LAYOUT</span><span class="mono small muted">View · Text · Pressable</span></div>
                <p class="small muted mt-sm" style="margin-bottom:0;">Center a bold monospace <code>00:00.0</code> display with <strong>Start/Pause</strong>, <strong>Lap</strong>, and <strong>Reset</strong> buttons.</p>
              </div>
              <div class="card" data-step="2">
                <div class="between"><span class="badge yellow">02 · STATE</span><span class="mono small muted">useState()</span></div>
                <p class="small muted mt-sm" style="margin-bottom:0;">Track <code>elapsedMs</code> (number), <code>isRunning</code> (boolean), and <code>laps</code> (string[]).</p>
              </div>
              <div class="card" data-step="3">
                <div class="between"><span class="badge rose">03 · TICK LOOP</span><span class="mono small muted">useEffect + setInterval</span></div>
                <p class="small muted mt-sm" style="margin-bottom:0;">When <code>isRunning</code> is true, tick every <code>100ms</code> via <code>setElapsed(p =&gt; p + 100)</code>.</p>
              </div>
              <div class="card card-teal" data-step="4">
                <div class="between"><span class="badge teal">04 · CLEANUP</span><span class="mono small">return () =&gt; clearInterval(id)</span></div>
                <p class="small muted mt-sm" style="margin-bottom:0;">Always clear the interval on pause/unmount to prevent zombie timers &amp; memory leaks.</p>
              </div>
            </div>

            <div class="phone">
              <div class="phone-pill"></div>
              <div class="mono small muted" style="text-align:center;">TARGET OUTPUT (TRY IT!)</div>
              <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px;">
                <div id="s13-ring" style="width:166px; height:166px; border-radius:50%; border:3px solid var(--ink); background:var(--yellow-soft); box-shadow:4px 4px 0 var(--ink); display:flex; flex-direction:column; align-items:center; justify-content:center;">
                  <div id="s13-disp" class="mono" style="font-size:2rem; font-weight:700;">00:00.0</div>
                  <div id="s13-lbl" class="mono small muted">PAUSED</div>
                </div>

                <div class="row" style="justify-content:center;">
                  <button id="s13-toggle" class="btn btn-yellow">▶ Start</button>
                  <button id="s13-lap" class="btn">🏁 Lap</button>
                  <button id="s13-reset" class="btn">↺ Reset</button>
                </div>

                <div id="s13-laps" class="mono small muted" style="width:100%; max-height:84px; overflow-y:auto; text-align:center;">
                  No laps recorded yet.
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      let elapsed = 0;
      let running = false;
      let timerId: number | null = null;
      const laps: string[] = [];

      const fmt = (ms: number) => {
        const m = Math.floor(ms / 60000);
        const s = Math.floor((ms % 60000) / 1000);
        const t = Math.floor((ms % 1000) / 100);
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${t}`;
      };

      const render = () => {
        const d = document.getElementById('s13-disp');
        const l = document.getElementById('s13-lbl');
        const r = document.getElementById('s13-ring');
        const b = document.getElementById('s13-toggle');
        if (!d || !l || !r || !b) return;
        d.textContent = fmt(elapsed);
        l.textContent = running ? 'RUNNING' : 'PAUSED';
        r.style.background = running ? 'var(--teal-soft)' : 'var(--yellow-soft)';
        b.textContent = running ? '⏸ Pause' : '▶ Start';
        b.className = running ? 'btn btn-teal' : 'btn btn-yellow';
      };

      const renderLaps = () => {
        const box = document.getElementById('s13-laps');
        if (!box) return;
        box.innerHTML = laps.length
          ? laps.map((x, i) => `<div>Lap ${laps.length - i}: <strong>${x}</strong></div>`).join('')
          : 'No laps recorded yet.';
      };

      document.getElementById('s13-toggle')?.addEventListener('click', () => {
        running = !running;
        if (running) {
          timerId = window.setInterval(() => {
            elapsed += 100;
            render();
          }, 100);
        } else if (timerId !== null) {
          clearInterval(timerId);
          timerId = null;
        }
        render();
      });

      document.getElementById('s13-lap')?.addEventListener('click', () => {
        if (elapsed === 0) return;
        laps.unshift(fmt(elapsed));
        renderLaps();
      });

      document.getElementById('s13-reset')?.addEventListener('click', () => {
        running = false;
        if (timerId !== null) clearInterval(timerId);
        timerId = null;
        elapsed = 0;
        laps.length = 0;
        render();
        renderLaps();
      });

      (this as unknown as { _cleanup?: () => void })._cleanup = () => {
        if (timerId !== null) clearInterval(timerId);
      };
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },

  // SLIDE 14: TIMER SCREEN REFERENCE CODE
  {
    id: 'timer-code-hints',
    actIndex: 3,
    actLabel: '03 / BUILD A SCREEN',
    title: 'Timer Screen: Code Checkpoints',
    steps: 1,
    notes: 'Switch tabs live if attendees get stuck on layout, hooks, or cleanup.',
    render() {
      return `
        <div class="slide">
          <div class="slide-head">
            <div>
              <div class="kicker">LIVE CHECKPOINTS</div>
              <h2 class="title">Timer Screen <span class="hl-blue">Reference Code</span></h2>
              <p class="subtitle">Reveal one tab at a time so nobody gets spoiled upfront.</p>
            </div>
            <div class="row">
              <button class="btn btn-yellow s14-tab" data-tab="0">01. Skeleton</button>
              <button class="btn s14-tab" data-tab="1">02. State &amp; Effect</button>
              <button class="btn s14-tab" data-tab="2">03. Full Solution</button>
              <button id="s14-copy" class="btn">📋 Copy</button>
            </div>
          </div>

          <pre id="s14-code" class="code-box" style="font-size:0.84rem; max-height:445px; overflow-y:auto;"></pre>
        </div>
      `;
    },
    onEnter() {
      const snippets = [
`import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
const COLORS = {
  background: '#FAF9F6',
  ink: '#171715',
  muted: '#77746D',
  line: '#E8E4DA',
  cream: '#FFF5D8',
  yellow: '#FFD34E',
  white: '#FFFFFF',
};
const MONO_FONT = Platform.select({
  ios: 'ui-monospace',
  web: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  default: 'monospace',
});
const DIAL_SHADOW_OFFSET = 7;
const BUTTON_SHADOW_OFFSET = 5;
function ButtonIcon({ name }) {
  if (name === 'pause') {
    return (
      <View style={styles.pauseIcon}>
        <View style={styles.pauseBar} />
        <View style={styles.pauseBar} />
      </View>
    );
  }
  if (name === 'flag') {
    return (
      <View style={styles.flagIcon}>
        <View style={styles.flagPole} />
        <View style={styles.flagCloth}>
          <View style={styles.flagNotch} />
        </View>
      </View>
    );
  }
  return <View style={styles.playIcon} />;
}
function StopwatchButton({
  label,
  accessibilityLabel,
  onPress,
  variant = 'light',
  icon,
  style,
}) {
  return (
    <View style={[styles.buttonFrame, style]}>
      <View pointerEvents="none" style={styles.buttonShadow} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        hitSlop={4}
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          variant === 'primary' ? styles.primaryButton : styles.lightButton,
          pressed && styles.pressedButton,
        ]}>
        {icon && <ButtonIcon name={icon} />}
        <Text style={styles.buttonText}>{label}</Text>
      </Pressable>
    </View>
  );
}
export default function StopwatchScreen() {
  const { width, height } = useWindowDimensions();
  const dialSize = Math.round(
    Math.min(300, Math.max(210, Math.min(width - 64, height * 0.36)))
  );
  const digitFontSize = Math.round(dialSize * 0.16);
  const dialSectionMargin = height < 700 ? 20 : 28;
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>STOPWATCH</Text>
          <Text style={styles.title}>Focus on Every Second</Text>
          <Text style={styles.subtitle}>A simple timer for every moment.</Text>
        </View>
        <View
          style={[
            styles.timerSection,
            { marginTop: dialSectionMargin, marginBottom: dialSectionMargin },
          ]}>
          <View
            style={{
              width: dialSize + DIAL_SHADOW_OFFSET,
              height: dialSize + DIAL_SHADOW_OFFSET,
              paddingRight: DIAL_SHADOW_OFFSET,
              paddingBottom: DIAL_SHADOW_OFFSET,
              position: 'relative',
            }}>
            <View
              pointerEvents="none"
              style={[
                styles.timerShadow,
                {
                  width: dialSize,
                  height: dialSize,
                  borderRadius: dialSize / 2,
                },
              ]}
            />
            <View
              style={[
                styles.timerFace,
                {
                  width: dialSize,
                  height: dialSize,
                  borderRadius: dialSize / 2,
                },
              ]}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.timerDigits, { fontSize: digitFontSize }]}>
                00:00.0
              </Text>
              <Text style={styles.timerStatus}>READY</Text>
            </View>
          </View>
        </View>
        <View style={styles.controls}>
          <View style={styles.buttonRow}>
            <StopwatchButton
              label="Start"
              accessibilityLabel="Start stopwatch"
              onPress={() => {}}
              variant="primary"
              icon="play"
              style={styles.rowButton}
            />
            <StopwatchButton
              label="Lap"
              accessibilityLabel="Record lap"
              onPress={() => {}}
              icon="flag"
              style={styles.rowButton}
            />
          </View>
          <StopwatchButton
            label="Reset"
            accessibilityLabel="Reset stopwatch and clear lap history"
            onPress={() => {}}
            style={styles.resetButton}
          />
        </View>
        <View style={styles.lapHistory}>
          <Text style={styles.sectionTitle}>LAP HISTORY</Text>
          <Text style={styles.emptyState}>No laps recorded yet.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 28,
  },
  header: {
    alignItems: 'center',
  },
  eyebrow: {
    color: COLORS.muted,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.8,
    marginBottom: 8,
  },
  title: {
    color: COLORS.ink,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.8,
    lineHeight: 36,
    textAlign: 'center',
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 5,
    textAlign: 'center',
  },
  timerSection: {
    alignItems: 'center',
  },
  timerShadow: {
    position: 'absolute',
    top: DIAL_SHADOW_OFFSET,
    left: DIAL_SHADOW_OFFSET,
    backgroundColor: COLORS.ink,
  },
  timerFace: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderWidth: 3,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.cream,
  },
  timerDigits: {
    color: COLORS.ink,
    fontFamily: MONO_FONT,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    letterSpacing: -1.5,
    ...Platform.select({
      android: { includeFontPadding: false },
      default: {},
    }),
  },
  timerStatus: {
    color: COLORS.ink,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.6,
    marginTop: 9,
  },
  controls: {
    alignItems: 'center',
    gap: 14,
  },
  buttonRow: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    gap: 14,
  },
  rowButton: {
    flex: 1,
  },
  resetButton: {
    width: '49%',
    minWidth: 144,
  },
  buttonFrame: {
    position: 'relative',
    paddingRight: BUTTON_SHADOW_OFFSET,
    paddingBottom: BUTTON_SHADOW_OFFSET,
  },
  buttonShadow: {
    position: 'absolute',
    top: BUTTON_SHADOW_OFFSET,
    left: BUTTON_SHADOW_OFFSET,
    right: 0,
    bottom: 0,
    borderRadius: 999,
    backgroundColor: COLORS.ink,
  },
  button: {
    height: 58,
    borderWidth: 2.5,
    borderColor: COLORS.ink,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
  },
  primaryButton: {
    backgroundColor: COLORS.yellow,
  },
  lightButton: {
    backgroundColor: COLORS.white,
  },
  pressedButton: {
    transform: [{ translateX: 4 }, { translateY: 4 }],
  },
  buttonText: {
    color: COLORS.ink,
    fontSize: 16,
    fontWeight: '700',
  },
  playIcon: {
    width: 0,
    height: 0,
    borderTopWidth: 7,
    borderBottomWidth: 7,
    borderLeftWidth: 11,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: COLORS.ink,
    marginLeft: 2,
  },
  pauseIcon: {
    flexDirection: 'row',
    gap: 3,
  },
  pauseBar: {
    width: 3.5,
    height: 13,
    borderRadius: 1,
    backgroundColor: COLORS.ink,
  },
  flagIcon: {
    width: 15,
    height: 16,
    position: 'relative',
  },
  flagPole: {
    position: 'absolute',
    left: 1,
    top: 1,
    bottom: 1,
    width: 2,
    borderRadius: 1,
    backgroundColor: COLORS.ink,
  },
  flagCloth: {
    position: 'absolute',
    left: 3,
    top: 1.5,
    width: 11,
    height: 8,
    borderTopRightRadius: 1,
    borderBottomRightRadius: 1,
    backgroundColor: COLORS.ink,
  },
  flagNotch: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 0,
    height: 0,
    borderTopWidth: 4,
    borderBottomWidth: 4,
    borderRightWidth: 3.5,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: COLORS.white,
  },
  lapHistory: {
    marginTop: 26,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    paddingTop: 18,
  },
  sectionTitle: {
    color: COLORS.ink,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  emptyState: {
    color: COLORS.muted,
    fontFamily: MONO_FONT,
    fontSize: 13,
    paddingVertical: 15,
    textAlign: 'center',
  },
});`,
`import { useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
const COLORS = {
  background: '#FAF9F6',
  ink: '#171715',
  muted: '#77746D',
  line: '#E8E4DA',
  cream: '#FFF5D8',
  yellow: '#FFD34E',
  white: '#FFFFFF',
};
const MONO_FONT = Platform.select({
  ios: 'ui-monospace',
  web: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  default: 'monospace',
});
const DIAL_SHADOW_OFFSET = 7;
const BUTTON_SHADOW_OFFSET = 5;
function clockNow() {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}
function formatTime(milliseconds) {
  const safeMs = Number.isFinite(milliseconds) ? Math.max(0, Math.floor(milliseconds)) : 0;
  const totalTenths = Math.floor(safeMs / 100);
  const tenths = totalTenths % 10;
  const totalSeconds = Math.floor(totalTenths / 10);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);
  return \`\${String(minutes).padStart(2, '0')}:\${String(seconds).padStart(2, '0')}.\${tenths}\`;
}
function getStopwatchStatus(isRunning, elapsedMs) {
  if (isRunning) return 'RUNNING';
  if (elapsedMs > 0) return 'PAUSED';
  return 'READY';
}
function ButtonIcon({ name }) {
  if (name === 'pause') {
    return (
      <View style={styles.pauseIcon}>
        <View style={styles.pauseBar} />
        <View style={styles.pauseBar} />
      </View>
    );
  }
  if (name === 'flag') {
    return (
      <View style={styles.flagIcon}>
        <View style={styles.flagPole} />
        <View style={styles.flagCloth}>
          <View style={styles.flagNotch} />
        </View>
      </View>
    );
  }
  return <View style={styles.playIcon} />;
}
function StopwatchButton({
  label,
  accessibilityLabel,
  onPress,
  variant = 'light',
  icon,
  style,
}) {
  return (
    <View style={[styles.buttonFrame, style]}>
      <View pointerEvents="none" style={styles.buttonShadow} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        hitSlop={4}
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          variant === 'primary' ? styles.primaryButton : styles.lightButton,
          pressed && styles.pressedButton,
        ]}>
        {icon && <ButtonIcon name={icon} />}
        <Text style={styles.buttonText}>{label}</Text>
      </Pressable>
    </View>
  );
}
export default function StopwatchScreen() {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState([]);
  const elapsedBaseRef = useRef(0);
  const startedAtRef = useRef(0);
  const runningRef = useRef(false);
  const { width, height } = useWindowDimensions();
  const dialSize = Math.round(
    Math.min(300, Math.max(210, Math.min(width - 64, height * 0.36)))
  );
  const digitFontSize = Math.round(dialSize * 0.16);
  const dialSectionMargin = height < 700 ? 20 : 28;
  useEffect(() => {
    if (!isRunning) return;
    const intervalId = setInterval(() => {
      if (!runningRef.current) return;
      setElapsedMs(elapsedBaseRef.current + (clockNow() - startedAtRef.current));
    }, 100);
    return () => clearInterval(intervalId);
  }, [isRunning]);
  const getCurrentElapsed = () =>
    runningRef.current
      ? elapsedBaseRef.current + (clockNow() - startedAtRef.current)
      : elapsedBaseRef.current;
  const toggleRunning = () => {
    if (runningRef.current) {
      const currentElapsed = getCurrentElapsed();
      runningRef.current = false;
      elapsedBaseRef.current = currentElapsed;
      setElapsedMs(currentElapsed);
      setIsRunning(false);
      return;
    }
    startedAtRef.current = clockNow();
    runningRef.current = true;
    setIsRunning(true);
  };
  const reset = () => {
    runningRef.current = false;
    elapsedBaseRef.current = 0;
    startedAtRef.current = 0;
    setElapsedMs(0);
    setIsRunning(false);
    setLaps([]);
  };
  const formattedTime = formatTime(elapsedMs);
  const status = getStopwatchStatus(isRunning, elapsedMs);
  const startAccessibilityLabel = isRunning
    ? 'Pause stopwatch'
    : elapsedMs > 0
      ? 'Resume stopwatch'
      : 'Start stopwatch';
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>STOPWATCH</Text>
          <Text style={styles.title}>Focus on Every Second</Text>
          <Text style={styles.subtitle}>A simple timer for every moment.</Text>
        </View>
        <View
          style={[
            styles.timerSection,
            { marginTop: dialSectionMargin, marginBottom: dialSectionMargin },
          ]}>
          <View
            accessible
            accessibilityLabel={\`Elapsed time \${formattedTime}, \${status.toLowerCase()}\`}
            style={{
              width: dialSize + DIAL_SHADOW_OFFSET,
              height: dialSize + DIAL_SHADOW_OFFSET,
              paddingRight: DIAL_SHADOW_OFFSET,
              paddingBottom: DIAL_SHADOW_OFFSET,
              position: 'relative',
            }}>
            <View
              pointerEvents="none"
              style={[
                styles.timerShadow,
                {
                  width: dialSize,
                  height: dialSize,
                  borderRadius: dialSize / 2,
                },
              ]}
            />
            <View
              style={[
                styles.timerFace,
                {
                  width: dialSize,
                  height: dialSize,
                  borderRadius: dialSize / 2,
                },
              ]}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.timerDigits, { fontSize: digitFontSize }]}>
                {formattedTime}
              </Text>
              <Text style={styles.timerStatus}>{status}</Text>
            </View>
          </View>
        </View>
        <View style={styles.controls}>
          <View style={styles.buttonRow}>
            <StopwatchButton
              label={isRunning ? 'Pause' : 'Start'}
              accessibilityLabel={startAccessibilityLabel}
              onPress={toggleRunning}
              variant="primary"
              icon={isRunning ? 'pause' : 'play'}
              style={styles.rowButton}
            />
            <StopwatchButton
              label="Lap"
              accessibilityLabel={\`Record lap at \${formattedTime}\`}
              onPress={() => {}}
              icon="flag"
              style={styles.rowButton}
            />
          </View>
          <StopwatchButton
            label="Reset"
            accessibilityLabel="Reset stopwatch and clear lap history"
            onPress={reset}
            style={styles.resetButton}
          />
        </View>
        <View style={styles.lapHistory}>
          <Text style={styles.sectionTitle}>LAP HISTORY</Text>
          {laps.length === 0 ? (
            <Text style={styles.emptyState}>No laps recorded yet.</Text>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 28,
  },
  header: {
    alignItems: 'center',
  },
  eyebrow: {
    color: COLORS.muted,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.8,
    marginBottom: 8,
  },
  title: {
    color: COLORS.ink,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.8,
    lineHeight: 36,
    textAlign: 'center',
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 5,
    textAlign: 'center',
  },
  timerSection: {
    alignItems: 'center',
  },
  timerShadow: {
    position: 'absolute',
    top: DIAL_SHADOW_OFFSET,
    left: DIAL_SHADOW_OFFSET,
    backgroundColor: COLORS.ink,
  },
  timerFace: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderWidth: 3,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.cream,
  },
  timerDigits: {
    color: COLORS.ink,
    fontFamily: MONO_FONT,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    letterSpacing: -1.5,
    ...Platform.select({
      android: { includeFontPadding: false },
      default: {},
    }),
  },
  timerStatus: {
    color: COLORS.ink,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.6,
    marginTop: 9,
  },
  controls: {
    alignItems: 'center',
    gap: 14,
  },
  buttonRow: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    gap: 14,
  },
  rowButton: {
    flex: 1,
  },
  resetButton: {
    width: '49%',
    minWidth: 144,
  },
  buttonFrame: {
    position: 'relative',
    paddingRight: BUTTON_SHADOW_OFFSET,
    paddingBottom: BUTTON_SHADOW_OFFSET,
  },
  buttonShadow: {
    position: 'absolute',
    top: BUTTON_SHADOW_OFFSET,
    left: BUTTON_SHADOW_OFFSET,
    right: 0,
    bottom: 0,
    borderRadius: 999,
    backgroundColor: COLORS.ink,
  },
  button: {
    height: 58,
    borderWidth: 2.5,
    borderColor: COLORS.ink,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
  },
  primaryButton: {
    backgroundColor: COLORS.yellow,
  },
  lightButton: {
    backgroundColor: COLORS.white,
  },
  pressedButton: {
    transform: [{ translateX: 4 }, { translateY: 4 }],
  },
  buttonText: {
    color: COLORS.ink,
    fontSize: 16,
    fontWeight: '700',
  },
  playIcon: {
    width: 0,
    height: 0,
    borderTopWidth: 7,
    borderBottomWidth: 7,
    borderLeftWidth: 11,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: COLORS.ink,
    marginLeft: 2,
  },
  pauseIcon: {
    flexDirection: 'row',
    gap: 3,
  },
  pauseBar: {
    width: 3.5,
    height: 13,
    borderRadius: 1,
    backgroundColor: COLORS.ink,
  },
  flagIcon: {
    width: 15,
    height: 16,
    position: 'relative',
  },
  flagPole: {
    position: 'absolute',
    left: 1,
    top: 1,
    bottom: 1,
    width: 2,
    borderRadius: 1,
    backgroundColor: COLORS.ink,
  },
  flagCloth: {
    position: 'absolute',
    left: 3,
    top: 1.5,
    width: 11,
    height: 8,
    borderTopRightRadius: 1,
    borderBottomRightRadius: 1,
    backgroundColor: COLORS.ink,
  },
  flagNotch: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 0,
    height: 0,
    borderTopWidth: 4,
    borderBottomWidth: 4,
    borderRightWidth: 3.5,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: COLORS.white,
  },
  lapHistory: {
    marginTop: 26,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    paddingTop: 18,
  },
  sectionTitle: {
    color: COLORS.ink,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  emptyState: {
    color: COLORS.muted,
    fontFamily: MONO_FONT,
    fontSize: 13,
    paddingVertical: 15,
    textAlign: 'center',
  },
});`,
`import { useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
const COLORS = {
  background: '#FAF9F6',
  ink: '#171715',
  muted: '#77746D',
  line: '#E8E4DA',
  cream: '#FFF5D8',
  yellow: '#FFD34E',
  white: '#FFFFFF',
};
const MONO_FONT = Platform.select({
  ios: 'ui-monospace',
  web: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  default: 'monospace',
});
const DIAL_SHADOW_OFFSET = 7;
const BUTTON_SHADOW_OFFSET = 5;
function clockNow() {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}
function formatTime(milliseconds) {
  const safeMs = Number.isFinite(milliseconds) ? Math.max(0, Math.floor(milliseconds)) : 0;
  const totalTenths = Math.floor(safeMs / 100);
  const tenths = totalTenths % 10;
  const totalSeconds = Math.floor(totalTenths / 10);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);
  return \`\${String(minutes).padStart(2, '0')}:\${String(seconds).padStart(2, '0')}.\${tenths}\`;
}
function prependLapRecord(currentLaps, elapsedMs) {
  const safeElapsed = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  const previousLapElapsed = currentLaps[0]?.elapsedMs ?? 0;
  return [
    {
      number: currentLaps.length + 1,
      elapsedMs: safeElapsed,
      splitMs: Math.max(0, safeElapsed - previousLapElapsed),
    },
    ...currentLaps,
  ];
}
function getStopwatchStatus(isRunning, elapsedMs) {
  if (isRunning) return 'RUNNING';
  if (elapsedMs > 0) return 'PAUSED';
  return 'READY';
}
function ButtonIcon({ name }) {
  if (name === 'pause') {
    return (
      <View style={styles.pauseIcon}>
        <View style={styles.pauseBar} />
        <View style={styles.pauseBar} />
      </View>
    );
  }
  if (name === 'flag') {
    return (
      <View style={styles.flagIcon}>
        <View style={styles.flagPole} />
        <View style={styles.flagCloth}>
          <View style={styles.flagNotch} />
        </View>
      </View>
    );
  }
  return <View style={styles.playIcon} />;
}
function StopwatchButton({
  label,
  accessibilityLabel,
  onPress,
  variant = 'light',
  icon,
  style,
}) {
  return (
    <View style={[styles.buttonFrame, style]}>
      <View pointerEvents="none" style={styles.buttonShadow} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        hitSlop={4}
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          variant === 'primary' ? styles.primaryButton : styles.lightButton,
          pressed && styles.pressedButton,
        ]}>
        {icon && <ButtonIcon name={icon} />}
        <Text style={styles.buttonText}>{label}</Text>
      </Pressable>
    </View>
  );
}
export default function StopwatchScreen() {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState([]);
  const elapsedBaseRef = useRef(0);
  const startedAtRef = useRef(0);
  const runningRef = useRef(false);
  const { width, height } = useWindowDimensions();
  const dialSize = Math.round(
    Math.min(300, Math.max(210, Math.min(width - 64, height * 0.36)))
  );
  const digitFontSize = Math.round(dialSize * 0.16);
  const dialSectionMargin = height < 700 ? 20 : 28;
  useEffect(() => {
    if (!isRunning) return;
    const intervalId = setInterval(() => {
      if (!runningRef.current) return;
      setElapsedMs(elapsedBaseRef.current + (clockNow() - startedAtRef.current));
    }, 100);
    return () => clearInterval(intervalId);
  }, [isRunning]);
  const getCurrentElapsed = () =>
    runningRef.current
      ? elapsedBaseRef.current + (clockNow() - startedAtRef.current)
      : elapsedBaseRef.current;
  const toggleRunning = () => {
    if (runningRef.current) {
      const currentElapsed = getCurrentElapsed();
      runningRef.current = false;
      elapsedBaseRef.current = currentElapsed;
      setElapsedMs(currentElapsed);
      setIsRunning(false);
      return;
    }
    startedAtRef.current = clockNow();
    runningRef.current = true;
    setIsRunning(true);
  };
  const recordLap = () => {
    const lapTime = getCurrentElapsed();
    setLaps((currentLaps) => prependLapRecord(currentLaps, lapTime));
    setElapsedMs(lapTime);
  };
  const reset = () => {
    runningRef.current = false;
    elapsedBaseRef.current = 0;
    startedAtRef.current = 0;
    setElapsedMs(0);
    setIsRunning(false);
    setLaps([]);
  };
  const formattedTime = formatTime(elapsedMs);
  const status = getStopwatchStatus(isRunning, elapsedMs);
  const startAccessibilityLabel = isRunning
    ? 'Pause stopwatch'
    : elapsedMs > 0
      ? 'Resume stopwatch'
      : 'Start stopwatch';
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>STOPWATCH</Text>
          <Text style={styles.title}>Focus on Every Second</Text>
          <Text style={styles.subtitle}>A simple timer for every moment.</Text>
        </View>
        <View
          style={[
            styles.timerSection,
            { marginTop: dialSectionMargin, marginBottom: dialSectionMargin },
          ]}>
          <View
            accessible
            accessibilityLabel={\`Elapsed time \${formattedTime}, \${status.toLowerCase()}\`}
            style={{
              width: dialSize + DIAL_SHADOW_OFFSET,
              height: dialSize + DIAL_SHADOW_OFFSET,
              paddingRight: DIAL_SHADOW_OFFSET,
              paddingBottom: DIAL_SHADOW_OFFSET,
              position: 'relative',
            }}>
            <View
              pointerEvents="none"
              style={[
                styles.timerShadow,
                {
                  width: dialSize,
                  height: dialSize,
                  borderRadius: dialSize / 2,
                },
              ]}
            />
            <View
              style={[
                styles.timerFace,
                {
                  width: dialSize,
                  height: dialSize,
                  borderRadius: dialSize / 2,
                },
              ]}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.timerDigits, { fontSize: digitFontSize }]}>
                {formattedTime}
              </Text>
              <Text style={styles.timerStatus}>{status}</Text>
            </View>
          </View>
        </View>
        <View style={styles.controls}>
          <View style={styles.buttonRow}>
            <StopwatchButton
              label={isRunning ? 'Pause' : 'Start'}
              accessibilityLabel={startAccessibilityLabel}
              onPress={toggleRunning}
              variant="primary"
              icon={isRunning ? 'pause' : 'play'}
              style={styles.rowButton}
            />
            <StopwatchButton
              label="Lap"
              accessibilityLabel={\`Record lap at \${formattedTime}\`}
              onPress={recordLap}
              icon="flag"
              style={styles.rowButton}
            />
          </View>
          <StopwatchButton
            label="Reset"
            accessibilityLabel="Reset stopwatch and clear lap history"
            onPress={reset}
            style={styles.resetButton}
          />
        </View>
        <View style={styles.lapHistory}>
          <Text style={styles.sectionTitle}>LAP HISTORY</Text>
          {laps.length === 0 ? (
            <Text style={styles.emptyState}>No laps recorded yet.</Text>
          ) : (
            <>
              <View style={styles.lapLabels}>
                <Text style={[styles.columnLabel, styles.lapNumberColumn]}>LAP</Text>
                <Text style={[styles.columnLabel, styles.timeColumn]}>TIME</Text>
                <Text style={[styles.columnLabel, styles.timeColumn]}>SPLIT</Text>
              </View>
              {laps.map((lap) => {
                const totalText = formatTime(lap.elapsedMs);
                const splitText = formatTime(lap.splitMs);
                return (
                  <View
                    key={lap.number}
                    accessible
                    accessibilityLabel={\`Lap \${lap.number}, total time \${totalText}, split \${splitText}\`}
                    style={styles.lapRow}>
                    <Text style={[styles.lapNumber, styles.lapNumberColumn]}>
                      {String(lap.number).padStart(2, '0')}
                    </Text>
                    <Text style={[styles.lapTime, styles.timeColumn]}>{totalText}</Text>
                    <Text style={[styles.lapSplit, styles.timeColumn]}>+{splitText}</Text>
                  </View>
                );
              })}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 28,
  },
  header: {
    alignItems: 'center',
  },
  eyebrow: {
    color: COLORS.muted,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.8,
    marginBottom: 8,
  },
  title: {
    color: COLORS.ink,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.8,
    lineHeight: 36,
    textAlign: 'center',
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 5,
    textAlign: 'center',
  },
  timerSection: {
    alignItems: 'center',
  },
  timerShadow: {
    position: 'absolute',
    top: DIAL_SHADOW_OFFSET,
    left: DIAL_SHADOW_OFFSET,
    backgroundColor: COLORS.ink,
  },
  timerFace: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderWidth: 3,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.cream,
  },
  timerDigits: {
    color: COLORS.ink,
    fontFamily: MONO_FONT,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    letterSpacing: -1.5,
    ...Platform.select({
      android: { includeFontPadding: false },
      default: {},
    }),
  },
  timerStatus: {
    color: COLORS.ink,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.6,
    marginTop: 9,
  },
  controls: {
    alignItems: 'center',
    gap: 14,
  },
  buttonRow: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    gap: 14,
  },
  rowButton: {
    flex: 1,
  },
  resetButton: {
    width: '49%',
    minWidth: 144,
  },
  buttonFrame: {
    position: 'relative',
    paddingRight: BUTTON_SHADOW_OFFSET,
    paddingBottom: BUTTON_SHADOW_OFFSET,
  },
  buttonShadow: {
    position: 'absolute',
    top: BUTTON_SHADOW_OFFSET,
    left: BUTTON_SHADOW_OFFSET,
    right: 0,
    bottom: 0,
    borderRadius: 999,
    backgroundColor: COLORS.ink,
  },
  button: {
    height: 58,
    borderWidth: 2.5,
    borderColor: COLORS.ink,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
  },
  primaryButton: {
    backgroundColor: COLORS.yellow,
  },
  lightButton: {
    backgroundColor: COLORS.white,
  },
  pressedButton: {
    transform: [{ translateX: 4 }, { translateY: 4 }],
  },
  buttonText: {
    color: COLORS.ink,
    fontSize: 16,
    fontWeight: '700',
  },
  playIcon: {
    width: 0,
    height: 0,
    borderTopWidth: 7,
    borderBottomWidth: 7,
    borderLeftWidth: 11,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: COLORS.ink,
    marginLeft: 2,
  },
  pauseIcon: {
    flexDirection: 'row',
    gap: 3,
  },
  pauseBar: {
    width: 3.5,
    height: 13,
    borderRadius: 1,
    backgroundColor: COLORS.ink,
  },
  flagIcon: {
    width: 15,
    height: 16,
    position: 'relative',
  },
  flagPole: {
    position: 'absolute',
    left: 1,
    top: 1,
    bottom: 1,
    width: 2,
    borderRadius: 1,
    backgroundColor: COLORS.ink,
  },
  flagCloth: {
    position: 'absolute',
    left: 3,
    top: 1.5,
    width: 11,
    height: 8,
    borderTopRightRadius: 1,
    borderBottomRightRadius: 1,
    backgroundColor: COLORS.ink,
  },
  flagNotch: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 0,
    height: 0,
    borderTopWidth: 4,
    borderBottomWidth: 4,
    borderRightWidth: 3.5,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: COLORS.white,
  },
  lapHistory: {
    marginTop: 26,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    paddingTop: 18,
  },
  sectionTitle: {
    color: COLORS.ink,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  emptyState: {
    color: COLORS.muted,
    fontFamily: MONO_FONT,
    fontSize: 13,
    paddingVertical: 15,
    textAlign: 'center',
  },
  lapLabels: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
    paddingBottom: 8,
  },
  columnLabel: {
    color: COLORS.muted,
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  lapNumberColumn: {
    flex: 0.7,
    textAlign: 'left',
  },
  timeColumn: {
    flex: 1,
    textAlign: 'right',
  },
  lapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
    minHeight: 48,
  },
  lapNumber: {
    color: COLORS.muted,
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '700',
  },
  lapTime: {
    color: COLORS.ink,
    fontFamily: MONO_FONT,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  lapSplit: {
    color: COLORS.muted,
    fontFamily: MONO_FONT,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
});`,
      ];
      let active = 0;
      const code = document.getElementById('s14-code');
      const setTab = (i: number) => {
        active = i;
        if (code) {
          code.textContent = snippets[i];
          code.scrollTop = 0;
        }
        document.querySelectorAll<HTMLElement>('.s14-tab').forEach((b) => {
          b.className = Number(b.dataset.tab) === i ? 'btn btn-yellow s14-tab' : 'btn s14-tab';
        });
      };
      document.querySelectorAll<HTMLElement>('.s14-tab').forEach((b) => {
        b.addEventListener('click', () => setTab(Number(b.dataset.tab)));
      });
      document.getElementById('s14-copy')?.addEventListener('click', () => {
        navigator.clipboard?.writeText(snippets[active]);
        const btn = document.getElementById('s14-copy');
        if (btn) {
          btn.textContent = '✓ Copied';
          setTimeout(() => { btn.textContent = '📋 Copy'; }, 1200);
        }
      });
      setTab(0);
    },
  },

  // SLIDE 15: WHICH AI TO USE — THE F*** AROUND & FIND OUT GRAPH (21 TOOLS!)
  {
    id: 'ai-fafo-graph',
    actIndex: 4,
    actLabel: '04 / BUILD WITH AI',
    title: 'Which AI to Use? — The F*** Around & Find Out Graph',
    steps: 1,
    notes:
      'All 21 AI coding tools plotted at once with real brand logos. Click any logo for the honest verdict, or filter by category.',
    render() {
      return `
        <div class="slide">
          <div class="slide-head">
            <div>
              <div class="kicker">01 · THE AI TOOL LANDSCAPE</div>
              <h2 class="title">The <span class="hl-rose">F*** Around</span> &amp; <span class="hl-yellow">Find Out</span> Graph</h2>
              <p class="subtitle">All 21 tools plotted on one graph. Click any logo to read the honest verdict.</p>
            </div>
            <div class="row">
              <button class="btn btn-yellow s15-flt" data-cat="all">All 21</button>
              <button class="btn s15-flt" data-cat="IDE">IDEs</button>
              <button class="btn s15-flt" data-cat="CLI">CLI / Agents</button>
              <button class="btn s15-flt" data-cat="Web">Web</button>
              <button class="btn s15-flt" data-cat="API">APIs / Local</button>
            </div>
          </div>

          <div class="fafo-grid">
            <div class="fafo-plot">
              <!-- Real L-shaped coordinate axes with sharp arrowheads -->
              <div class="fafo-axis-y"></div>
              <svg class="fafo-arrow-y" viewBox="0 0 18 16" fill="none" aria-hidden="true">
                <polygon points="9,0 18,16 0,16" fill="#141413" />
              </svg>
              <div class="fafo-axis-x"></div>
              <svg class="fafo-arrow-x" viewBox="0 0 16 18" fill="none" aria-hidden="true">
                <polygon points="16,9 0,0 0,18" fill="#141413" />
              </svg>

              <!-- Axis titles -->
              <div class="fafo-ax-y">Find out &rarr;</div>
              <div class="fafo-ax-x">F*** around &rarr;</div>

              <!-- 0–100% coordinate plane inside the axes -->
              <div id="s15-plot" class="fafo-stage">
                <div class="fafo-cross-v"></div>
                <div class="fafo-cross-h"></div>

                <div class="fafo-q" style="top:8px; left:10px;">SAFE &amp; PRODUCTIVE</div>
                <div class="fafo-q" style="top:8px; right:10px;">MAX POWER · MAX CHAOS</div>
                <div class="fafo-q" style="bottom:8px; left:10px;">TRAINING WHEELS</div>
                <div class="fafo-q" style="bottom:8px; right:10px;">CHAOS · LOW SIGNAL</div>
              </div>
            </div>

            <div class="card card-yellow col" style="justify-content:space-between;">
              <div>
                <div class="between">
                  <span id="s15-cat" class="badge ink">CLI</span>
                  <span id="s15-coords" class="mono small">FA 50 · FO 50</span>
                </div>
                <div class="row" style="margin:14px 0 10px; gap:12px; flex-wrap:nowrap;">
                  <img id="s15-logo" class="fafo-card-logo" src="/logos/ai/opencode.svg" alt="OpenCode logo" />
                  <h2 id="s15-name" style="margin:0; font-family:var(--font-display); font-size:1.75rem; line-height:1.05;">OpenCode</h2>
                </div>
                <p id="s15-desc" style="margin:0; line-height:1.55; color:var(--ink-soft); font-size:0.94rem;">
                  Right in the sweet-spot middle. Open-source terminal agent — solid power, clean UX, hackable without burning your afternoon.
                </p>
              </div>

              <div class="col" style="gap:10px;">
                <div class="card-flat" style="padding:12px 14px;">
                  <div class="stat-k">Best For</div>
                  <div id="s15-best" class="small" style="margin-top:4px; font-weight:600;">Daily terminal coding with model flexibility.</div>
                </div>
                <div class="row" style="justify-content:space-between;">
                  <span class="badge blue">IDE</span>
                  <span class="badge teal">CLI</span>
                  <span class="badge yellow">Web</span>
                  <span class="badge rose">API</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      type ToolItem = {
        name: string;
        logo: string;
        x: number;
        y: number;
        cat: 'IDE' | 'CLI' | 'Web' | 'API';
        anchor?: boolean;
        lblLeft?: boolean;
        desc: string;
        best: string;
      };

      const tools: ToolItem[] = [
        { name: 'OpenCode', logo: '/logos/ai/opencode.svg', x: 50, y: 50, cat: 'CLI', anchor: true, desc: 'Right in the sweet-spot middle. Open-source terminal agent — solid power, clean UX, hackable without burning your afternoon.', best: 'Daily terminal coding with model flexibility.' },
        { name: 'Qoder', logo: '/logos/ai/qoder.svg', x: 80, y: 20, cat: 'IDE', anchor: true, desc: 'More F*** Around, less Find Out. Lots of flashy autonomous knobs, frequent "wait why did it rewrite 14 files?" detours.', best: 'Experimenting — keep git commit handy.' },
        { name: 'Cursor', logo: '/logos/ai/cursor.svg', x: 32, y: 69, cat: 'IDE', anchor: true, lblLeft: true, desc: 'Less F*** Around, high Find Out. Reliable daily-driver IDE with Tab autocomplete, Composer, and sensible guardrails.', best: 'Shipping production features fast with low friction.' },
        { name: 'OpenRouter', logo: '/logos/ai/openrouter.svg', x: 91, y: 95, cat: 'API', anchor: true, lblLeft: true, desc: 'Highest ceiling on the graph. Serves every Claude model plus 300+ others over one raw API — unlimited potential if you build your own harness, unlimited footguns if you don\'t.', best: 'Custom agents, model routing, and power users.' },

        { name: 'Claude Code', logo: '/logos/ai/claude.svg', x: 42, y: 83, cat: 'CLI', desc: 'Goated terminal-native surgical beast. Low setup friction, absurdly strong multi-file reasoning and refactoring.', best: 'Deep repo work, debugging, and architecture refactors.' },
        { name: 'Antigravity', logo: '/logos/ai/antigravity.svg', x: 28, y: 16, cat: 'IDE', desc: 'Low setup friction, but the actual output rarely lives up to the hype. Feels clunky and gets in your way when you just want to ship.', best: 'Testing your patience.' },
        { name: 'Codex CLI', logo: '/logos/ai/codex.svg', x: 55, y: 78, cat: 'CLI', desc: 'Sandboxed CLI coding agent with clean diffs and strong reasoning.', best: 'Scoped engineering tasks directly in your repo.' },
        { name: 'Windsurf', logo: '/logos/ai/windsurf.svg', x: 24, y: 59, cat: 'IDE', desc: 'Polished Cascade agentic IDE; smooth onboarding, slightly tighter rails than CLI agents.', best: 'Devs migrating from VS Code wanting agent flows.' },
        { name: 'GitHub Copilot', logo: '/logos/ai/copilot.svg', x: 14, y: 45, cat: 'IDE', desc: 'Safe inline autocomplete. Rarely breaks your codebase, rarely solves big architectural problems alone.', best: 'Boilerplate speed-ups in enterprise repos.' },
        { name: 'ChatGPT Web', logo: '/logos/ai/chatgpt.svg', x: 12, y: 24, cat: 'Web', desc: 'Classic copy-paste loop. Zero repo awareness, great for brainstorming and quick explanations.', best: 'Learning concepts and one-off scripts.' },
        { name: 'Lovable', logo: '/logos/ai/lovable.svg', x: 16, y: 36, cat: 'Web', desc: 'Prompt-to-deployed-app in 60 seconds. Magic for MVPs, hits a wall once custom backend logic grows.', best: 'Hackathon landing pages & quick demos.' },
        { name: 'Bolt.new', logo: '/logos/ai/bolt.svg', x: 28, y: 32, cat: 'Web', desc: 'Instant in-browser WebContainers. Super fun until package versions fight each other.', best: 'Rapid UI prototypes without local setup.' },
        { name: 'v0', logo: '/logos/ai/v0.svg', x: 22, y: 50, cat: 'Web', desc: 'Laser-focused on clean React/Tailwind UI components with surprisingly low chaos.', best: 'Generating polished UI blocks fast.' },
        { name: 'Replit Agent', logo: '/logos/ai/replit.svg', x: 34, y: 42, cat: 'Web', desc: 'Cloud IDE + hosting + agent in one box. Great zero-config start, less low-level control.', best: 'Weekend web apps deployed from a browser.' },
        { name: 'Cline / Roo', logo: '/logos/ai/cline.svg', x: 63, y: 66, cat: 'IDE', desc: 'BYO API key inside VS Code. Huge flexibility and power — just keep an eye on your token meter!', best: 'Power users who want transparent VS Code agents.' },
        { name: 'Aider', logo: '/logos/ai/aider.svg', x: 67, y: 76, cat: 'CLI', desc: 'Git-native terminal legend. Pure diffs, auto-commits, rewards engineers who already know Git cold.', best: 'Clean, disciplined CLI pair-programming.' },
        { name: 'Trae', logo: '/logos/ai/trae.svg', x: 63, y: 34, cat: 'IDE', desc: 'Glossy AI IDE with generous free tiers; fun to poke at, uneven on tricky multi-file bugs.', best: 'Trying free-tier agent workflows.' },
        { name: 'Devin', logo: '/logos/ai/devin.svg', x: 78, y: 44, cat: 'CLI', lblLeft: true, desc: 'Cloud autonomous SWE. Can knock out well-specced tickets, can also wander off into the woods.', best: 'Async well-defined backlog tickets.' },
        { name: 'Ollama / MLX', logo: '/logos/ai/ollama.svg', x: 83, y: 62, cat: 'API', lblLeft: true, desc: 'Run local open-weights models offline on Apple Silicon. $0 API bill, lots of quantization tinkering.', best: 'Privacy, offline hacking, and local experimentation.' },
        { name: 'LiteLLM', logo: '/logos/ai/litellm.svg', x: 86, y: 77, cat: 'API', lblLeft: true, desc: 'Build your own multi-provider proxy, fallbacks, and tool harness. You own the magic and the bugs.', best: 'Production AI infra & custom agent builders.' },
        { name: 'AutoGPT', logo: '/logos/ai/autogpt.svg', x: 87, y: 10, cat: 'CLI', lblLeft: true, desc: 'Peak F*** Around, near-zero Find Out. Burns $12 in an infinite loop planning how to plan.', best: 'Comedy and learning why bounded loops matter.' },
      ];

      const plot = document.getElementById('s15-plot');
      if (!plot) return;

      const selectTool = (t: ToolItem, el: HTMLButtonElement) => {
        plot.querySelectorAll('.fafo-node').forEach((n) => n.classList.remove('selected'));
        el.classList.add('selected');
        const set = (id: string, val: string) => {
          const node = document.getElementById(id);
          if (node) node.textContent = val;
        };
        set('s15-name', t.name);
        set('s15-cat', t.cat);
        set('s15-coords', `FA ${t.x} · FO ${t.y}`);
        set('s15-desc', t.desc);
        set('s15-best', t.best);
        const logoImg = document.getElementById('s15-logo') as HTMLImageElement | null;
        if (logoImg) {
          logoImg.src = t.logo;
          logoImg.alt = `${t.name} logo`;
        }
      };

      const nodes = tools.map((t) => {
        const btn = document.createElement('button');
        btn.className = `fafo-node${t.anchor ? ' anchor' : ''}${t.lblLeft ? ' lbl-left' : ''}`;
        btn.style.left = `${t.x}%`;
        btn.style.bottom = `${t.y}%`;
        btn.innerHTML = `<img class="fafo-node-logo" src="${t.logo}" alt="${t.name}" /><span>${t.name}</span>`;
        btn.addEventListener('click', () => selectTool(t, btn));
        plot.appendChild(btn);
        return { t, btn };
      });

      const applyFilter = (cat: string) => {
        document.querySelectorAll<HTMLElement>('.s15-flt').forEach((b) => {
          b.className = b.dataset.cat === cat ? 'btn btn-yellow s15-flt' : 'btn s15-flt';
        });
        nodes.forEach(({ t, btn }) => {
          const show = cat === 'all' || t.cat === cat;
          btn.classList.toggle('dimmed', !show);
        });
      };

      document.querySelectorAll<HTMLElement>('.s15-flt').forEach((b) => {
        b.addEventListener('click', () => applyFilter(b.dataset.cat || 'all'));
      });
      applyFilter('all');
      selectTool(tools[0], nodes[0].btn);
    },
  },

  // SLIDE 16: HOW TO PROMPT — ANATOMY OF A REAL ENGINEERING PROMPT
  {
    id: 'how-to-prompt',
    actIndex: 4,
    actLabel: '04 / BUILD WITH AI',
    title: 'How to Prompt — Write a Mini Spec, Not a Wish',
    steps: 4,
    notes:
      'Step through with Spacebar (or click any part of the prompt) to break down the 4 ingredients of a real coding-agent prompt: Context (@files), One Scoped Job, Explicit Guardrails, and Verification.',
    render() {
      return `
        <div class="slide">
          <div class="slide-head">
            <div>
              <div class="kicker">02 · PROMPTING LIKE AN ENGINEER</div>
              <h2 class="title">Write a <span class="hl-teal">Mini Spec</span>, Not a <span class="hl-rose">Wish</span></h2>
              <p class="subtitle">An AI coding agent is a fast junior dev with zero memory of your repo. Give it files, scope, guardrails, and a test.</p>
            </div>
          </div>

          <div class="grid-2-wide">
            <div class="col" style="gap:12px;">
              <div class="card card-rose" style="padding:12px 16px;">
                <div class="between">
                  <span class="badge rose">✕ THE WISH</span>
                  <span class="mono small muted">AI guesses everything → broken spaghetti</span>
                </div>
                <div class="mono" style="margin-top:8px; font-size:0.9rem; font-weight:700; color:var(--ink);">
                  "build me instagram with dark mode and make it clean"
                </div>
              </div>

              <div class="prompt-sheet">
                <div class="between" style="margin-bottom:2px;">
                  <span class="badge teal">✓ THE REAL PROMPT</span>
                  <span class="mono" style="font-size:0.7rem; color:#a1a1aa;">Click any block or press Space</span>
                </div>

                <div class="prompt-seg" data-p="1">
                  <div class="prompt-seg-tag">01 · Point at real files</div>
                  <div>Read <span class="fn">@TimerScreen.tsx</span> and <span class="fn">@theme.ts</span> first. Follow our existing StyleSheet tokens and button layout.</div>
                </div>

                <div class="prompt-seg" data-p="2">
                  <div class="prompt-seg-tag">02 · One scoped job</div>
                  <div>Add a <span class="str">"Lap"</span> button next to Start that appends the current formatted time to a scrollable list below the clock.</div>
                </div>

                <div class="prompt-seg" data-p="3">
                  <div class="prompt-seg-tag">03 · Guardrails (what NOT to touch)</div>
                  <div>Keep lap state local in <span class="fn">TimerScreen.tsx</span>. Zero new npm packages. Tapping Reset must also clear all laps.</div>
                </div>

                <div class="prompt-seg" data-p="4">
                  <div class="prompt-seg-tag">04 · Plan &amp; verify</div>
                  <div>Explain your plan in 3 bullets before editing. After editing, run <span class="num">npx tsc --noEmit</span> and confirm zero errors.</div>
                </div>
              </div>
            </div>

            <div class="col" style="gap:12px; justify-content:space-between;">
              <div class="card prompt-rule" data-step="1" data-p="1">
                <span class="badge blue">01 · CONTEXT OVER ADJECTIVES</span>
                <p class="small muted mt-sm" style="margin-bottom:0;">
                  Tagging <code>@file</code> beats 200 words of description. AI reads your actual types, naming, and styles instead of inventing new ones.
                </p>
              </div>

              <div class="card prompt-rule" data-step="2" data-p="2">
                <span class="badge yellow">02 · ONE SMALL DIFF AT A TIME</span>
                <p class="small muted mt-sm" style="margin-bottom:0;">
                  Ask for <strong>one feature</strong> you can review in 60 seconds. Commit when it works, then prompt the next piece.
                </p>
              </div>

              <div class="card prompt-rule" data-step="3" data-p="3">
                <span class="badge teal">03 · EXPLICIT GUARDRAILS</span>
                <p class="small muted mt-sm" style="margin-bottom:0;">
                  Without boundaries, agents install random libraries and refactor 6 unrelated files. Spell out what stays untouched.
                </p>
              </div>

              <div class="card prompt-rule card-rose" data-step="4" data-p="4">
                <span class="badge rose">04 · FORCE SELF-VERIFICATION</span>
                <p class="small muted mt-sm" style="margin-bottom:0;">
                  Ask for a 3-bullet plan before big edits, and make the agent run the typechecker or build so it catches its own mistakes.
                </p>
              </div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      const highlight = (n: number) => {
        document.querySelectorAll<HTMLElement>('.prompt-seg').forEach((el) => {
          el.classList.toggle('active', Number(el.dataset.p) === n);
        });
        document.querySelectorAll<HTMLElement>('.prompt-rule').forEach((el) => {
          el.classList.toggle('active', Number(el.dataset.p) === n);
        });
      };
      document.querySelectorAll<HTMLElement>('.prompt-seg, .prompt-rule').forEach((el) => {
        el.addEventListener('click', () => highlight(Number(el.dataset.p)));
      });
      (this as unknown as { _hl?: (n: number) => void })._hl = highlight;
      highlight(1);
    },
    onStep(step) {
      (this as unknown as { _hl?: (n: number) => void })._hl?.(Math.max(1, Math.min(4, step)));
    },
  },

  // SLIDE 17: READING & FIXING WHAT AI WRITES
  {
    id: 'reading-ai-code',
    actIndex: 4,
    actLabel: '04 / BUILD WITH AI',
    title: 'Reading & Fixing What AI Writes',
    steps: 3,
    notes:
      'Ask the room to spot both subtle bugs in this AI-generated TimerScreen before pressing Space: (1) stale closure on seconds + 1, (2) missing clearInterval cleanup.',
    render() {
      return `
        <div class="slide">
          <div class="slide-head">
            <div>
              <div class="kicker">03 · ALWAYS READ THE DIFF</div>
              <h2 class="title">Spot the <span class="hl-rose">AI Bugs</span> in Our Timer</h2>
              <p class="subtitle">Compiles cleanly with zero TypeScript errors — and breaks in production. Can you spot both?</p>
            </div>
            <div class="row">
              <button id="s17-buggy" class="btn btn-rose">🐛 AI First Draft</button>
              <button id="s17-fixed" class="btn">✅ Reviewed &amp; Fixed</button>
            </div>
          </div>

          <div class="grid-2">
            <pre id="s17-code" class="code-box" style="font-size:0.84rem; line-height:1.65;"></pre>

            <div class="col">
              <div class="card card-rose" data-step="1">
                <span class="badge rose">BUG #1 · STALE CLOSURE</span>
                <p class="small mt-sm" style="margin-bottom:0;">
                  <code>setSeconds(seconds + 1)</code> traps <code>seconds = 0</code> forever — timer freezes at <code>0 → 1 → 1 → 1...</code>
                </p>
              </div>
              <div class="card card-yellow" data-step="2">
                <span class="badge yellow">BUG #2 · MEMORY LEAK</span>
                <p class="small mt-sm" style="margin-bottom:0;">
                  No <code>clearInterval(id)</code>! Pausing doesn't stop the tick, and tapping Start 3 times makes it run at <strong>3× speed</strong>.
                </p>
              </div>
              <div class="card card-teal" data-step="3">
                <span class="badge teal">THE TAKEAWAY</span>
                <p class="small mt-sm" style="margin-bottom:0;">
                  AI writes code 10× faster — so <strong>reading code &amp; understanding state</strong> is now your real superpower.
                </p>
              </div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      const buggy = `<span class="code-line"><span class="kw">const</span> [seconds, setSeconds] = <span class="fn">useState</span>(<span class="num">0</span>);</span><span class="code-line"><span class="kw">const</span> [running, setRunning] = <span class="fn">useState</span>(<span class="kw">false</span>);</span><span class="code-line"></span><span class="code-line"><span class="fn">useEffect</span>(() =&gt; {</span><span class="code-line">  <span class="kw">if</span> (running) {</span><span class="code-line bug">    <span class="fn">setInterval</span>(() =&gt; {</span><span class="code-line bug">      <span class="fn">setSeconds</span>(seconds + <span class="num">1</span>); <span class="cm">// 💥 Stale closure!</span></span><span class="code-line bug">    }, <span class="num">1000</span>); <span class="cm">// 💥 Never cleared!</span></span><span class="code-line">  }</span><span class="code-line">}, [running]);</span>`;
      const fixed = `<span class="code-line"><span class="kw">const</span> [seconds, setSeconds] = <span class="fn">useState</span>(<span class="num">0</span>);</span><span class="code-line"><span class="kw">const</span> [running, setRunning] = <span class="fn">useState</span>(<span class="kw">false</span>);</span><span class="code-line"></span><span class="code-line"><span class="fn">useEffect</span>(() =&gt; {</span><span class="code-line">  <span class="kw">if</span> (!running) <span class="kw">return</span>;</span><span class="code-line fix">  <span class="kw">const</span> id = <span class="fn">setInterval</span>(() =&gt; {</span><span class="code-line fix">    <span class="fn">setSeconds</span>((prev) =&gt; prev + <span class="num">1</span>); <span class="cm">// ✓ Fresh state</span></span><span class="code-line fix">  }, <span class="num">1000</span>);</span><span class="code-line fix">  <span class="kw">return</span> () =&gt; <span class="fn">clearInterval</span>(id); <span class="cm">// ✓ Zero leaks</span></span><span class="code-line">}, [running]);</span>`;

      const setMode = (isFixed: boolean) => {
        const el = document.getElementById('s17-code');
        const b1 = document.getElementById('s17-buggy');
        const b2 = document.getElementById('s17-fixed');
        if (el) el.innerHTML = isFixed ? fixed : buggy;
        if (b1) b1.className = !isFixed ? 'btn btn-rose' : 'btn';
        if (b2) b2.className = isFixed ? 'btn btn-teal' : 'btn';
      };
      document.getElementById('s17-buggy')?.addEventListener('click', () => setMode(false));
      document.getElementById('s17-fixed')?.addEventListener('click', () => setMode(true));
      (this as unknown as { _mode?: (f: boolean) => void })._mode = setMode;
      setMode(false);
    },
    onStep(step) {
      (this as unknown as { _mode?: (f: boolean) => void })._mode?.(step >= 3);
    },
  },

  // SLIDE 18: DEBUGGING LOOP
  {
    id: 'debugging-loop',
    actIndex: 4,
    actLabel: '04 / BUILD WITH AI',
    title: 'Debugging Like an Engineer',
    steps: 4,
    notes:
      'Close with the 4-step debugging loop: Reproduce → Read the actual stack trace → Isolate minimal context → Verify the git diff.',
    render() {
      return `
        <div class="slide">
          <div class="slide-head">
            <div>
              <div class="kicker">04 · THE DEBUGGING LOOP</div>
              <h2 class="title">Stop Pasting <span class="hl-rose">"it broke, fix pls"</span></h2>
              <p class="subtitle">Four surgical steps that solve 95% of bugs in 3 minutes instead of 3 hours.</p>
            </div>
          </div>

          <div class="grid-2">
            <div class="card" data-step="1">
              <div class="between"><span class="badge blue">01 · REPRODUCE</span><span class="mono small muted">Deterministic</span></div>
              <h3 style="margin:8px 0 4px; font-family:var(--font-display);">Make it fail on command</h3>
              <p class="small muted" style="margin:0;">If you can't trigger the bug reliably, neither you nor AI can prove it's actually fixed.</p>
            </div>

            <div class="card" data-step="2">
              <div class="between"><span class="badge yellow">02 · READ THE STACK TRACE</span><span class="mono small muted">Line #</span></div>
              <h3 style="margin:8px 0 4px; font-family:var(--font-display);">Top line + your file line</h3>
              <p class="small muted" style="margin:0;"><code>Cannot read 'map' of undefined at Feed.tsx:42</code> already hands you 80% of the answer.</p>
            </div>

            <div class="card" data-step="3">
              <div class="between"><span class="badge rose">03 · ISOLATE CONTEXT</span><span class="mono small muted">30 lines</span></div>
              <h3 style="margin:8px 0 4px; font-family:var(--font-display);">Hand AI the exact crime scene</h3>
              <p class="small muted" style="margin:0;">Give it: expected behavior + exact error + the 30 lines around line 42 — not your entire repo.</p>
            </div>

            <div class="card card-teal" data-step="4">
              <div class="between"><span class="badge teal">04 · VERIFY THE DIFF</span><span class="mono small">git diff</span></div>
              <h3 style="margin:8px 0 4px; font-family:var(--font-display);">Root cause, not a band-aid</h3>
              <p class="small muted" style="margin:0;">Watch out for AI swallowing errors with empty <code>try/catch {}</code> or <code>@ts-ignore</code>.</p>
            </div>
          </div>
        </div>
      `;
    },
  },

  // SLIDE 19: CLOSING
  {
    id: 'closing',
    actIndex: 0,
    actLabel: 'WRAP-UP',
    title: 'Questions? Let\'s Build.',
    steps: 1,
    notes: 'Thank everyone! Hit G anytime during Q&A to jump straight back to any simulation or the FAFO graph.',
    render() {
      return `
        <div class="slide hero-canvas" style="text-align:center; align-items:center; justify-content:center; gap:22px;">
          <span class="badge yellow">IGNITEX // APP.EXE</span>
          <h1 class="hero-wordmark" style="font-size:clamp(3.6rem, 7.6vw, 6.8rem);">Now Go Ship It.</h1>
          <p class="subtitle" style="text-align:center; margin:0;">
            Understand the stack. Design for scale. Ship fast with AI — and always read the diff.
          </p>

          <div class="card card-blue" data-step="1" style="min-width:360px; margin-top:8px;">
            <div style="font-family:var(--font-display); font-size:1.5rem; font-weight:700;">Anuvab Das</div>
            <div class="small" style="margin-top:4px; font-weight:600;">App Lead · IgniteX &nbsp;|&nbsp; Ex-Volvo SWE</div>
            <div class="mono small mt-sm">Questions? Hit <kbd>G</kbd> to jump back to any live demo.</div>
          </div>
        </div>
      `;
    },
  },
];
