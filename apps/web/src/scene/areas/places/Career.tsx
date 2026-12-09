import { Text } from '@react-three/drei';
import { useUsable } from '../../../world/usables';
import { useT } from '../../../i18n';
import { useArea } from '../../../store/area';
import { useJourney } from '../../../store/journey';
import { chibiMaterial } from '../../chibi/buildChibi';
import { lpmGlassMat, preloadLpm, useLpmParts } from '../../LpmModel';
import {
  AREA,
  BOARD_IN,
  BOARD_OUT,
  DESKS,
  DESK_SPOT,
  FRAME,
  GARDEN_BENCHES,
  GARDEN_TREES,
  GLASS_X,
  GLASS_Z,
  OFFICE,
  PLANTS,
  RACKS,
  RECEPTION,
  WAIT_CHAIRS,
  WHITEBOARD,
  WORK_SPOT,
} from '../../../world/places/career';
import { BuildingShell } from '../Building';
import { AreaGroup, Ground, Merged, box, tree } from '../kit';

preloadLpm('office_kit');

const openDesk = () => useArea.getState().setPanel(true, 'activity');

/** Furniture from office_kit: the career desk, job boards, IT workstations, server racks, whiteboard, plants. */
function Furniture() {
  const kit = useLpmParts('office_kit');
  const m = chibiMaterial();
  const g = (n: string) => kit[`SM_OF_${n}`]!;
  return (
    <group>
      <mesh geometry={g('Reception')} material={m} position={[RECEPTION.x, 0, RECEPTION.z]} castShadow />
      <mesh geometry={g('Board')} material={m} position={[BOARD_OUT.x, 0, BOARD_OUT.z]} castShadow />
      <mesh geometry={g('Board')} material={m} position={[BOARD_IN.x, 0, BOARD_IN.z]} />
      {DESKS.map((d, i) => (
        <group key={i} position={[d.x, 0, d.z]}>
          {/* the screens face the sitter on the +z side */}
          <mesh geometry={g('Desk')} material={m} castShadow />
          <mesh geometry={g('Chair')} material={m} position={[0, 0, 0.75]} rotation-y={Math.PI} />
        </group>
      ))}
      {RACKS.map((r, i) => (
        <mesh key={i} geometry={g('Rack')} material={m} position={[r.x, 0, r.z]} castShadow />
      ))}
      <mesh geometry={g('Whiteboard')} material={m} position={[WHITEBOARD.x, 0, WHITEBOARD.z]} />
      {WAIT_CHAIRS.map((c, i) => (
        <mesh key={i} geometry={g('Chair')} material={m} position={[c.x, 0, c.z]} rotation-y={Math.PI / 2} />
      ))}
      {PLANTS.map(([x, z], i) => (
        <mesh key={i} geometry={g('Plant')} material={m} position={[x, 0, z]} castShadow />
      ))}
    </group>
  );
}

/** Glass wall between the lobby and the IT office, a carpet in the office, the path, benches, trees and hedges. */
function Grounds() {
  const len = GLASS_Z[1] - GLASS_Z[0];
  return (
    <>
      <mesh position={[GLASS_X, 1.5, (GLASS_Z[0] + GLASS_Z[1]) / 2]} material={lpmGlassMat} renderOrder={1}>
        <boxGeometry args={[0.06, 3, len]} />
      </mesh>
      <Merged
        build={(p) => {
          // glass wall frame
          p.add(box(0.12, 0.12, len), '#9aa4b2', { p: [GLASS_X, 3.0, (GLASS_Z[0] + GLASS_Z[1]) / 2] });
          p.add(box(0.12, 0.2, len), '#9aa4b2', { p: [GLASS_X, 0.1, (GLASS_Z[0] + GLASS_Z[1]) / 2] });
          p.add(box(0.12, 3, 0.12), '#9aa4b2', { p: [GLASS_X, 1.5, GLASS_Z[1]] });
          for (const b of GARDEN_BENCHES) {
            p.add(box(2, 0.1, 0.5), '#8d6e63', { p: [b.x, 0.45, b.z] });
            p.add(box(2, 0.45, 0.08), '#8d6e63', { p: [b.x, 0.72, b.z - 0.25] });
            for (const dx of [-0.85, 0.85]) p.add(box(0.08, 0.45, 0.45), '#455a64', { p: [b.x + dx, 0.22, b.z] });
          }
          for (const [x, z] of GARDEN_TREES) tree(p, x, z, 1.1);
          for (const s of [-1, 1]) p.add(box(0.7, 0.8, 23), '#4f8f3a', { p: [s * 27.5, 0.4, -11.8] });
          p.add(box(55, 0.8, 0.7), '#4f8f3a', { p: [0, 0.4, -23.2] });
          // sign by the gate
          p.add(box(0.12, 2.2, 0.12), '#90a4ae', { p: [-3.6, 1.1, -1.0] });
          p.add(box(1.9, 1.2, 0.12), '#3f51b5', { p: [-3.6, 2.6, -1.0] });
        }}
      />
    </>
  );
}

/** The career desk (register for a job, the IT games) and a workstation that opens the same panel. */
function DeskUsables() {
  const t = useT();
  const job = useJourney((s) => s.view?.state.career);
  useUsable({ id: 'career-desk', ...frameXZ(DESK_SPOT), r: 1.8, icon: '💼', label: job ? t('Career desk') : t('Register for a job'), priority: true, use: openDesk });
  useUsable({ id: 'career-work', ...frameXZ(WORK_SPOT), r: 1.4, icon: '💻', label: t('Work at the computer'), disabled: job ? undefined : t('Register for a job at the career desk first'), use: openDesk });
  return null;
}
function frameXZ(p: { x: number; z: number }) {
  const [x, z] = FRAME.toWorld(p.x, p.z);
  return { x, z };
}

export default function Career() {
  return (
    <AreaGroup area={AREA}>
      <Ground x0={-28} x1={28} z0={-23.5} z1={0} color="#a9d98a" y={0.006} />
      <Ground x0={-1.8} x1={1.8} z0={-8} z1={0} color="#e6e1d6" y={0.012} />
      <BuildingShell b={OFFICE} name="Bright Future Career Centre" frame={FRAME}>
        {/* office carpet */}
        <Ground x0={GLASS_X + 0.1} x1={OFFICE.x1 - 0.2} z0={OFFICE.z0 + 0.2} z1={-11.6} color="#c5cae9" y={0.03} />
        <Furniture />
        <DeskUsables />
        <Text position={[RECEPTION.x, 2.55, OFFICE.z0 + 0.2]} fontSize={0.42} color="#3f51b5" anchorX="center" anchorY="middle">
          CAREER DESK
        </Text>
        <Text position={[BOARD_IN.x, 2.55, BOARD_IN.z + 0.1]} fontSize={0.28} color="#283593" anchorX="center" anchorY="middle">
          JOBS · IT · NURSE · CHEF · DESIGNER
        </Text>
        <Text position={[11, 2.65, OFFICE.z0 + 0.2]} fontSize={0.4} color="#3f51b5" anchorX="center" anchorY="middle">
          IT TEAM
        </Text>
        <Text position={[WHITEBOARD.x, 1.98, WHITEBOARD.z + 0.06]} fontSize={0.1} color="#37474f" anchorX="center" anchorY="middle">
          {'TO DO          DOING          DONE'}
        </Text>
      </BuildingShell>
      <Grounds />
      <Text position={[BOARD_OUT.x, 2.45, BOARD_OUT.z + 0.1]} fontSize={0.22} color="#ffffff" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#1a237e">
        JOBS BOARD
      </Text>
      <Text position={[-3.6, 2.75, -0.93]} fontSize={0.24} color="#ffffff" anchorX="center" anchorY="middle">
        Career Centre
      </Text>
      <Text position={[-3.6, 2.4, -0.93]} fontSize={0.15} color="#e8eaf6" anchorX="center" anchorY="middle">
        {'Find your job · IT team'}
      </Text>
    </AreaGroup>
  );
}
