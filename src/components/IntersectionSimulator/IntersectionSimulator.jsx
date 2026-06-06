import { useState } from 'react';
import { useTraffic } from '../../context/useTraffic';
import { LANE_CONFIG, MODE_LANES, MODES } from '../../utils/constants';
import { densityToColor } from '../../utils/densityUtils';
import EmergencyBadge from './EmergencyBadge';
import './IntersectionSimulator.css';

export default function IntersectionSimulator() {
  const { trafficData, activeMode } = useTraffic();
  const lanes = trafficData?.lanes ?? {};
  const emergency = trafficData?.emergency_override ?? false;
  const activeLanes = MODE_LANES[activeMode] ?? ['N', 'S', 'E', 'W'];

  const getLane = (l) => lanes[l] ?? { density: 0, signal: 'red', vehicle_count: 0, green_time: 15 };


  // 3D Scene Rotation (Interactive Mouse / Touch drag orbit control)
  const [rotation, setRotation] = useState({ x: 52, z: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, rotX: 52, rotZ: 0 });

  const handleMouseDown = (e) => {
    setIsDragging(true);
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    setDragStart({
      x: clientX,
      y: clientY,
      rotX: rotation.x,
      rotZ: rotation.z
    });
    // Prevent selection/dragging defaults
    if (e.cancelable) e.preventDefault();
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const deltaX = clientX - dragStart.x;
    const deltaY = clientY - dragStart.y;
    
    // Sensitivity: degrees rotated per screen pixel dragged (higher for natural responsiveness)
    const sensX = 0.6;
    const sensZ = 0.6;
    
    // Rotate Z based on horizontal drag (yaw)
    const newRotZ = dragStart.rotZ - deltaX * sensZ;
    // Rotate X based on vertical drag (pitch) - inverted deltaY so dragging UP tilts the view top-down
    const newRotX = Math.min(Math.max(dragStart.rotX - deltaY * sensX, 10), 88);
    
    setRotation({ x: newRotX, z: newRotZ });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div className={`intersection-panel card panel-1 ${emergency ? 'emergency-active' : ''}`} id="intersection-simulator">
      <div className="section-header">
        <span className="section-dot" />
        <span className="section-title">3D Intersection Simulator</span>
        {emergency && <EmergencyBadge />}
        <span className="view-tag">{activeMode?.toUpperCase().replace('-', ' ')} · LIVE</span>
      </div>

      {/* ── 3D Scene (Interactive Mouse / Touch Drag Orbit View) ── */}
      <div 
        className="scene-viewport"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchMove={handleMouseMove}
        onTouchEnd={handleMouseUp}
      >
        {/* ── Atmospheric Lighting Decoration (2D overlays) ── */}
        <div className="scene-corner-glow nw" />
        <div className="scene-corner-glow ne" />
        <div className="scene-corner-glow sw" />
        <div className="scene-corner-glow se" />
        <div className="scene-light-orb orb-1" />
        <div className="scene-light-orb orb-2" />
        <div className="scene-light-orb orb-3" />
        <div className="scene-light-orb orb-4" />
        <div className="scene-fog-layer top" />
        <div className="scene-fog-layer bottom" />
        <div className="scene-fog-layer left-vignette" />
        <div className="scene-fog-layer right-vignette" />

        <div className="scene-3d">
          <div 
            className="world"
            style={{ transform: `rotateX(${rotation.x}deg) rotateZ(${rotation.z}deg)` }}
          >
            {/* Ground plane */}
            <div className="ground-plane" />

            {/* Road surfaces based on active mode */}
            {activeMode === MODES.FOUR_WAY && (
              <>
                <div className="road-ns" />
                <div className="road-ew" />
              </>
            )}
            {activeMode === MODES.THREE_WAY_N && (
              <>
                <div className="road-n" />
                <div className="road-ew" />
              </>
            )}
            {activeMode === MODES.THREE_WAY_S && (
              <>
                <div className="road-s" />
                <div className="road-ew" />
              </>
            )}
            {activeMode === MODES.THREE_WAY_E && (
              <>
                <div className="road-ns" />
                <div className="road-e" />
              </>
            )}

            {/* Zebra crossings */}
            {activeLanes.includes('N') && <div className="zebra zebra-n" />}
            {activeLanes.includes('S') && <div className="zebra zebra-s" />}
            {activeLanes.includes('E') && <div className="zebra zebra-e" />}
            {activeLanes.includes('W') && <div className="zebra zebra-w" />}

            {/* Center box markings */}
            <div className="center-box" />

            {/* Lane dividers */}
            {activeMode === MODES.FOUR_WAY && (
              <>
                <div className="divider divider-ns" />
                <div className="divider divider-ew" />
              </>
            )}
            {activeMode === MODES.THREE_WAY_N && (
              <>
                <div className="divider divider-ns divider-n-half" />
                <div className="divider divider-ew" />
              </>
            )}
            {activeMode === MODES.THREE_WAY_S && (
              <>
                <div className="divider divider-ns divider-s-half" />
                <div className="divider divider-ew" />
              </>
            )}
            {activeMode === MODES.THREE_WAY_E && (
              <>
                <div className="divider divider-ns" />
                <div className="divider divider-ew divider-e-half" />
              </>
            )}

            {/* Concrete Sidewalks based on active mode */}
            {activeMode === MODES.FOUR_WAY && (
              <>
                <div className="sidewalk corner-nw" />
                <div className="sidewalk corner-ne" />
                <div className="sidewalk corner-sw" />
                <div className="sidewalk corner-se" />
              </>
            )}
            {activeMode === MODES.THREE_WAY_N && (
              <>
                <div className="sidewalk corner-nw" />
                <div className="sidewalk corner-ne" />
                <div className="sidewalk corner-south-wide" />
              </>
            )}
            {activeMode === MODES.THREE_WAY_S && (
              <>
                <div className="sidewalk corner-sw" />
                <div className="sidewalk corner-se" />
                <div className="sidewalk corner-north-wide" />
              </>
            )}
            {activeMode === MODES.THREE_WAY_E && (
              <>
                <div className="sidewalk corner-ne" />
                <div className="sidewalk corner-se" />
                <div className="sidewalk corner-west-wide" />
              </>
            )}

            {/* 3D Trees based on active mode */}
            {activeMode === MODES.FOUR_WAY && (
              <>
                <Tree3D x={30} y={85} />
                <Tree3D x={85} y={30} />
                <Tree3D x={330} y={85} />
                <Tree3D x={275} y={30} />
                <Tree3D x={30} y={275} />
                <Tree3D x={85} y={330} />
                <Tree3D x={330} y={275} />
                <Tree3D x={275} y={330} />
              </>
            )}
            {activeMode === MODES.THREE_WAY_N && (
              <>
                <Tree3D x={30} y={85} />
                <Tree3D x={85} y={30} />
                <Tree3D x={330} y={85} />
                <Tree3D x={275} y={30} />
                <Tree3D x={40} y={320} />
                <Tree3D x={320} y={320} />
              </>
            )}
            {activeMode === MODES.THREE_WAY_S && (
              <>
                <Tree3D x={30} y={275} />
                <Tree3D x={85} y={330} />
                <Tree3D x={330} y={275} />
                <Tree3D x={275} y={330} />
                <Tree3D x={40} y={40} />
                <Tree3D x={320} y={40} />
              </>
            )}
            {activeMode === MODES.THREE_WAY_E && (
              <>
                <Tree3D x={330} y={85} />
                <Tree3D x={275} y={30} />
                <Tree3D x={330} y={275} />
                <Tree3D x={275} y={330} />
                <Tree3D x={40} y={40} />
                <Tree3D x={40} y={320} />
              </>
            )}

            {/* 3D Streetlights based on active lanes */}
            {activeLanes.includes('N') && <StreetLight3D x={126} y={70} armDir="e" gx={157} gy={70} />}
            {activeLanes.includes('S') && <StreetLight3D x={234} y={290} armDir="w" gx={202} gy={290} />}
            {activeLanes.includes('E') && <StreetLight3D x={290} y={126} armDir="s" gx={290} gy={157} />}
            {activeLanes.includes('W') && <StreetLight3D x={70} y={234} armDir="n" gx={70} gy={202} />}

            {/* Corner buildings based on active mode */}
            {activeMode === MODES.FOUR_WAY && (
              <>
                <Building corner="nw" height={90} color="#4A5D4E" />
                <Building corner="ne" height={120} color="#384A3C" />
                <Building corner="sw" height={70}  color="#4A5D4E" />
                <Building corner="se" height={100} color="#384A3C" />
              </>
            )}
            {activeMode === MODES.THREE_WAY_N && (
              <>
                <Building corner="nw" height={90} color="#4A5D4E" />
                <Building corner="ne" height={120} color="#384A3C" />
                <Building corner="south-wide" height={85} color="#384A3C" />
              </>
            )}
            {activeMode === MODES.THREE_WAY_S && (
              <>
                <Building corner="sw" height={70} color="#4A5D4E" />
                <Building corner="se" height={100} color="#384A3C" />
                <Building corner="north-wide" height={85} color="#4A5D4E" />
              </>
            )}
            {activeMode === MODES.THREE_WAY_E && (
              <>
                <Building corner="ne" height={120} color="#384A3C" />
                <Building corner="se" height={100} color="#384A3C" />
                <Building corner="west-wide" height={85} color="#4A5D4E" />
              </>
            )}



            {/* Traffic lights at active branches */}
            {activeLanes.map(lane => (
              <TrafficLight3D key={lane} lane={lane} data={getLane(lane)} />
            ))}

            {/* Animated vehicles on active branches */}
            {activeLanes.map(lane => (
              <VehicleStream
                key={lane}
                lane={lane}
                data={getLane(lane)}
              />
            ))}

            {/* Ground glow under active signal */}
            {activeLanes.map(lane => getLane(lane).signal === 'green' && (
              <div key={lane} className={`signal-ground-glow glow-${lane.toLowerCase()}`} />
            ))}

            {/* Emergency strobe */}
            {emergency && <div className="emergency-strobe" />}
          </div>
        </div>

        {/* Floating HUD overlays */}
        <div className="hud-overlays">
          {activeLanes.map(lane => {
            const d = getLane(lane);
            return (
              <div
                key={lane}
                className={`hud-lane hud-${lane.toLowerCase()} ${d.signal === 'green' ? 'hud-active' : ''}`}
              >
                <div className="hud-lane-name" style={{ color: LANE_CONFIG[lane].color }}>
                  {LANE_CONFIG[lane].label}
                </div>
                <div className="hud-density text-mono">{d.density}<span style={{fontSize:'0.6rem', opacity:0.6}}>%</span></div>
                <div className={`hud-signal hud-signal-${d.signal}`}>{d.signal.toUpperCase()}</div>
                {d.signal === 'green' && (
                  <div className="hud-timer text-mono">{d.green_time}s</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Lane Stats Row */}
      <div className="lane-stats-row" style={{ '--cols': activeLanes.length }}>
        {activeLanes.map(lane => {
          const d = getLane(lane);
          const color = densityToColor(d.density);
          return (
            <div key={lane} className={`lane-stat-card ${d.signal === 'green' ? 'active' : ''}`}>
              <div className="lane-stat-label" style={{ color: LANE_CONFIG[lane].color }}>
                {LANE_CONFIG[lane].label}
              </div>
              <div className="lane-density-bar">
                <div
                  className="lane-density-fill"
                  style={{ width: `${d.density}%`, background: color }}
                />
              </div>
              <div className="lane-stat-density text-mono">{d.density}<span className="lane-stat-unit">%</span></div>
              <div className="lane-stat-sub">{d.vehicle_count}v · {d.green_time}s</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── 3D Traffic Light Pole ───────────────────────────────────── */
function TrafficLight3D({ lane, data }) {
  const { signal = 'red' } = data;
  const positions = {
    N: 'tl-n', S: 'tl-s', E: 'tl-e', W: 'tl-w',
  };
  return (
    <div className={`tl3d ${positions[lane]}`}>
      {/* pole */}
      <div className="tl3d-pole" />
      {/* horizontal cantilever arm extending over the road */}
      <div className="tl3d-arm" />
      {/* housing */}
      <div className={`tl3d-housing ${signal === 'green' ? 'tl3d-active' : ''}`}>
        <div className={`tl3d-bulb tl3d-red    ${signal === 'red'    ? 'on' : ''}`} />
        <div className={`tl3d-bulb tl3d-yellow ${signal === 'yellow' ? 'on' : ''}`} />
        <div className={`tl3d-bulb tl3d-green  ${signal === 'green'  ? 'on' : ''}`} />
      </div>
      {/* secondary housing facing the user/camera directly */}
      <div className={`tl3d-housing-user ${signal === 'green' ? 'tl3d-active' : ''}`}>
        <div className={`tl3d-bulb tl3d-red    ${signal === 'red'    ? 'on' : ''}`} />
        <div className={`tl3d-bulb tl3d-yellow ${signal === 'yellow' ? 'on' : ''}`} />
        <div className={`tl3d-bulb tl3d-green  ${signal === 'green'  ? 'on' : ''}`} />
      </div>
      {/* ground glow cone */}
      {signal === 'green' && <div className="tl3d-cone" />}
    </div>
  );
}

/* ── Animated Vehicle Stream ─────────────────────────────────── */
function VehicleStream({ lane, data }) {
  const { vehicle_count = 0, signal } = data;
  const count = Math.min(Math.max(1, Math.round(vehicle_count / 2)), 5);
  const isGreen = signal === 'green';
  const isVertical = lane === 'N' || lane === 'S';

  const types = ['sedan', 'suv', 'truck', 'van'];
  const colors = [
    '#52734D', // Primary Forest Green
    '#91C788', // Light Sage Green
    '#EE6C4D', // Accent Coral Red
    '#E63946', // Signal Red
    '#FF9F1C', // Amber
    '#FFFFFF', // White
    '#555555', // Charcoal
  ];

  const getVehicleDims = (type, isVertical, lane) => {
    if (type === 'sedan') {
      return isVertical ? {
        w: 10, l: 20, h: 6,
        wc: 8, lc: 11, hc: 4,
        cl: 1, ct: 4
      } : {
        w: 20, l: 10, h: 6,
        wc: 11, lc: 8, hc: 4,
        cl: 4, ct: 1
      };
    } else if (type === 'suv') {
      return isVertical ? {
        w: 11, l: 22, h: 8,
        wc: 9, lc: 13, hc: 5,
        cl: 1, ct: 4
      } : {
        w: 22, l: 11, h: 8,
        wc: 13, lc: 9, hc: 5,
        cl: 4, ct: 1
      };
    } else if (type === 'truck') {
      if (isVertical) {
        const isSouthbound = lane === 'N';
        return {
          w: 11, l: 28, h: 9,
          wc: 11, lc: 8, hc: 7,
          cl: 0, ct: isSouthbound ? 18 : 2
        };
      } else {
        const isWestbound = lane === 'E';
        return {
          w: 28, l: 11, h: 9,
          wc: 8, lc: 11, hc: 7,
          cl: isWestbound ? 2 : 18, ct: 0
        };
      }
    } else { // 'van'
      return isVertical ? {
        w: 11, l: 24, h: 10,
        wc: 9, lc: 20, hc: 2,
        cl: 1, ct: 2
      } : {
        w: 24, l: 11, h: 10,
        wc: 20, lc: 9, hc: 2,
        cl: 2, ct: 1
      };
    }
  };

  return (
    <div className={`vehicle-stream vs-${lane.toLowerCase()} ${isGreen ? 'vs-flowing' : 'vs-stopped'}`}>
      {Array.from({ length: count }).map((_, i) => {
        const type = types[i % types.length];
        const color = colors[(i * 3) % colors.length];
        const dims = getVehicleDims(type, isVertical, lane);

        return (
          <div
            key={i}
            className={`vehicle3d v-${lane.toLowerCase()} v-type-${type}`}
            style={{
              animationDelay: `${i * 0.6}s`,
              animationPlayState: isGreen ? 'running' : 'paused',
              '--vcolor': color,
              '--w': `${dims.w}px`,
              '--l': `${dims.l}px`,
              '--h': `${dims.h}px`,
              '--wc': `${dims.wc}px`,
              '--lc': `${dims.lc}px`,
              '--hc': `${dims.hc}px`,
              '--cl': `${dims.cl}px`,
              '--ct': `${dims.ct}px`,
            }}
          >
            {/* Chassis Box */}
            <div className="v-chassis">
              <div className="face f-top" />
              <div className="face f-front" />
              <div className="face f-back" />
              <div className="face f-left" />
              <div className="face f-right" />
            </div>

            {/* Cabin Box */}
            <div className="v-cabin">
              <div className="face f-top" />
              <div className="face f-front" />
              <div className="face f-back" />
              <div className="face f-left" />
              <div className="face f-right" />
            </div>

            {isGreen && <div className="vehicle3d-trail" />}
          </div>
        );
      })}
    </div>
  );
}

/* ── 3D Building ─────────────────────────────────────────────── */
function Building({ corner, height, color }) {
  const hasAntenna = corner === 'ne' || corner === 'west-wide';
  const hasHelipad = corner === 'ne' || corner === 'se' || corner === 'south-wide';
  const hasHvac = corner === 'nw' || corner === 'sw' || corner === 'north-wide' || corner === 'south-wide';

  return (
    <div className={`building building-${corner}`} style={{ '--bh': `${height}px`, '--bcolor': color }}>
      {/* Roof face */}
      <div className="b-face b-top">
        {hasHelipad && (
          <div className="roof-helipad">
            <div className="helipad-text">H</div>
          </div>
        )}
        {hasHvac && (
          <div className="roof-hvac">
            <div className="hvac-face h-top" />
            <div className="hvac-face h-front" />
            <div className="hvac-face h-side" />
          </div>
        )}
        {hasAntenna && (
          <div className="roof-antenna">
            <div className="antenna-pole" />
            <div className="antenna-beacon" />
          </div>
        )}
      </div>

      {/* Front Face */}
      <div className="b-face b-front">
        <div className="b-facade-windows" />
      </div>

      {/* Side Face */}
      <div className="b-face b-side">
        <div className="b-facade-windows" />
      </div>
    </div>
  );
}

/* ── 3D Tree ─────────────────────────────────────────────────── */
function Tree3D({ x, y }) {
  return (
    <div className="tree3d" style={{ left: `${x}px`, top: `${y}px` }}>
      <div className="tree-trunk" />
      <div className="tree-foliage" />
    </div>
  );
}

/* ── 3D Streetlight ──────────────────────────────────────────── */
function StreetLight3D({ x, y, armDir, gx, gy }) {
  const dx = gx - x;
  const dy = gy - y;
  return (
    <div className={`streetlight3d sl-${armDir}`} style={{ left: `${x}px`, top: `${y}px` }}>
      <div className="sl-pole" />
      <div className="sl-arm" />
      <div className="sl-head" />
      <div className="sl-glow" style={{ transform: `translate3d(${dx}px, ${dy}px, 0.5px)` }} />
    </div>
  );
}
