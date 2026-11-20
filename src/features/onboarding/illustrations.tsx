import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { Text } from '@/components/ui/text';

// Figma: Ekranlar / A · Karşılama / A2 · Tanıtım "Scene" katmanları (345×300).
// Renkler temadan bağımsız: illüstrasyon her iki temada da gece sahası.

const W = 345;
const H = 300;

const bg = (gx: number, gy: number) =>
  `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2030"/><stop offset="1" stop-color="#0B0B0F"/></linearGradient><radialGradient id="glow" cx="${gx}" cy="${gy}" r="0.6"><stop offset="0" stop-color="#FF5A1F" stop-opacity="0.35"/><stop offset="1" stop-color="#FF5A1F" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#glow)"/>`;

const court = `<g stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="2" fill="none"><path d="M-10 130H355"/><path d="M140 130L120 210H224L204 130"/><path d="M120 210A52 18 0 0 0 224 210"/><path d="M20 130C5 230 110 285 172 285C234 285 340 230 325 130"/></g>`;

const hoop = (x: number, y: number) =>
  `<rect x="${x - 40}" y="${y - 56}" width="80" height="50" fill="#FFFFFF" fill-opacity="0.05" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="2"/><rect x="${x - 15}" y="${y - 36}" width="30" height="22" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="1.5" fill="none"/><g stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="1.2" fill="none"><path d="M${x - 16} ${y + 2}L${x - 10} ${y + 22}M${x - 8} ${y + 3}L${x - 6} ${y + 24}M${x} ${y + 4}V${y + 25}M${x + 8} ${y + 3}L${x + 6} ${y + 24}M${x + 16} ${y + 2}L${x + 10} ${y + 22}"/><path d="M${x - 13} ${y + 12}H${x + 13}M${x - 10} ${y + 20}H${x + 10}"/></g><ellipse cx="${x}" cy="${y}" rx="18" ry="5" stroke="#FF5A1F" stroke-width="3" fill="none"/>`;

const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">${body}</svg>`;

const placePhone = svg(
  `${bg(0.5, 0.1)}${court}${hoop(172, 96)}
<rect x="144" y="80" width="56" height="48" rx="3" stroke="#C6FF3D" stroke-width="1.5" stroke-dasharray="5 4"/>
<path d="M172 246L104 112H240Z" fill="#C6FF3D" fill-opacity="0.10" stroke="#C6FF3D" stroke-opacity="0.55" stroke-width="1.5" stroke-dasharray="6 5"/>
<ellipse cx="172" cy="274" rx="56" ry="13" fill="#FF5A1F" fill-opacity="0.25" stroke="#FF5A1F" stroke-width="2.5"/>
<path d="M150 270L142 286M194 270L202 286M172 270V288" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="2" stroke-linecap="round"/>
<rect x="138" y="236" width="68" height="36" rx="6" fill="#0B0B0F" stroke="#FFFFFF" stroke-opacity="0.9" stroke-width="2"/>
<rect x="156" y="241" width="44" height="26" rx="2" fill="#1F2937"/><path d="M162 258L170 250L176 255L184 246L194 254" stroke="#C6FF3D" stroke-width="1.5" fill="none"/>
<circle cx="147" cy="254" r="3.5" fill="#C6FF3D"/>`,
);

const shoot = svg(
  `${bg(0.75, 0.2)}${court}${hoop(266, 92)}
<path d="M58 252Q150 -20 262 88" stroke="#FF5A1F" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 9"/>
<circle cx="104" cy="160" r="5" fill="#FF5A1F" fill-opacity="0.3"/><circle cx="140" cy="104" r="7" fill="#FF5A1F" fill-opacity="0.45"/><circle cx="180" cy="72" r="10" fill="#FF5A1F" fill-opacity="0.6"/>
<circle cx="232" cy="62" r="17" fill="#FF5A1F"/><g stroke="#111118" stroke-width="1.6" fill="none"><path d="M215 62H249M232 45V79"/><path d="M220 50Q232 62 220 74M244 50Q232 62 244 74"/></g>
<circle cx="58" cy="258" r="18" stroke="#C6FF3D" stroke-width="2" stroke-opacity="0.5"/><circle cx="58" cy="258" r="9" fill="#C6FF3D"/>
<g fill="#C6FF3D"><path d="M300 56l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><path d="M236 110l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M310 120l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/></g>`,
);

const climb = svg(
  `${bg(0.5, 0.45)}
<path d="M24 150L78 118L112 128L160 78L198 90L262 40" stroke="#C6FF3D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.85"/><path d="M262 40L246 42L258 54Z" fill="#C6FF3D"/>
<path d="M-10 252H355" stroke="#FFFFFF" stroke-opacity="0.2" stroke-width="2"/>
<rect x="58" y="186" width="76" height="66" fill="#A8B3C2"/><rect x="58" y="186" width="76" height="8" fill="#FFFFFF" fill-opacity="0.3"/>
<rect x="134" y="148" width="77" height="104" fill="#F5B301"/><rect x="134" y="148" width="77" height="8" fill="#FFFFFF" fill-opacity="0.35"/>
<rect x="211" y="206" width="76" height="46" fill="#C9773B"/><rect x="211" y="206" width="76" height="8" fill="#FFFFFF" fill-opacity="0.25"/>
<path d="M150 138L154 112L164 124L172.5 104L181 124L191 112L195 138Z" fill="#F5B301"/><circle cx="154" cy="110" r="3" fill="#F5B301"/><circle cx="172.5" cy="102" r="3" fill="#F5B301"/><circle cx="191" cy="110" r="3" fill="#F5B301"/>
<rect x="96" y="96" width="8" height="4" fill="#FF5A1F" transform="rotate(30 100 98)"/><rect x="232" y="118" width="8" height="4" fill="#C6FF3D" transform="rotate(-25 236 120)"/><rect x="120" y="70" width="6" height="3" fill="#FFFFFF" fill-opacity="0.7" transform="rotate(60 123 71)"/><rect x="214" y="84" width="8" height="4" fill="#FF5A1F" transform="rotate(-40 218 86)"/><rect x="70" y="150" width="6" height="3" fill="#C6FF3D" transform="rotate(15 73 151)"/><rect x="280" y="160" width="7" height="3" fill="#FFFFFF" fill-opacity="0.6" transform="rotate(45 283 161)"/><circle cx="250" cy="150" r="3" fill="#FF5A1F"/><circle cx="90" cy="125" r="2.5" fill="#FFFFFF" fill-opacity="0.7"/><circle cx="300" cy="96" r="2.5" fill="#C6FF3D"/>`,
);

/** Metin katmanları (Figma'da ayrı text node'lar). Konumlar 345×300 sahneye göre. */
type Label = { text: string; x: number; y: number; chip?: boolean };

const SCENES: Record<'place' | 'shoot' | 'climb', { xml: string; labels: Label[] }> = {
  place: { xml: placePhone, labels: [] },
  shoot: { xml: shoot, labels: [{ text: '+3', x: 276, y: 112, chip: true }] },
  climb: {
    xml: climb,
    labels: [
      { text: '2', x: 86, y: 200 },
      { text: '1', x: 163, y: 164 },
      { text: '3', x: 240, y: 214 },
    ],
  },
};

export type SceneName = keyof typeof SCENES;

export function OnboardingScene({ name, width }: { name: SceneName; width: number }) {
  const scale = width / W;
  const scene = SCENES[name];
  return (
    <View style={{ width, height: H * scale, overflow: 'hidden' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SvgXml xml={scene.xml} width={width} height={H * scale} />
      {scene.labels.map((l) => (
        <View
          key={l.text}
          style={[
            styles.label,
            { left: l.x * scale, top: l.y * scale },
            l.chip && styles.chip,
          ]}>
          <Text variant={l.chip ? 'title/m' : 'hud/label'} style={{ color: '#111118' }}>
            {l.text}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { position: 'absolute' },
  chip: { backgroundColor: '#C6FF3D', paddingHorizontal: 8, paddingVertical: 2 },
});
