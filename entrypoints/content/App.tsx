import { useState, useEffect, useRef, useCallback } from 'react';
import type { Guide, CaliperMessage, CaliperState, GridConfig } from '@/lib/types';
import {
  DEFAULT_GRID,
  DEFAULT_BASELINE,
  DEFAULT_GUIDE_COLOR,
  GRID_PRESETS,
  BASELINE_PRESETS,
  BREAKPOINTS,
} from '@/lib/constants';
import { loadGuides, saveGuides } from '@/lib/storage';

function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r}, ${g}, ${b}`;
}

function getBreakpoint(w: number): string {
  return BREAKPOINTS.find(([, min]) => w >= min)?.[0] ?? 'xs';
}

const hostname = location.hostname;

const DEFAULT_STATE: CaliperState = {
  gridVisible: false,
  baselineVisible: false,
  guidesActive: false,
  measureActive: false,
  rulersVisible: false,
  gridColumns: DEFAULT_GRID.columns,
  gridMaxWidth: DEFAULT_GRID.maxWidth,
  gridGutter: DEFAULT_GRID.gutter,
  gridMargin: DEFAULT_GRID.margin,
  gridOpacity: DEFAULT_GRID.opacity,
  gridColor: DEFAULT_GRID.color,
  baselineSize: DEFAULT_BASELINE.size,
  guideColor: DEFAULT_GUIDE_COLOR,
  guideCount: 0,
};

function toGridPatch(nextGrid: GridConfig): Pick<CaliperState, 'gridColumns' | 'gridMaxWidth' | 'gridGutter' | 'gridMargin' | 'gridOpacity' | 'gridColor'> {
  return {
    gridColumns: nextGrid.columns,
    gridMaxWidth: nextGrid.maxWidth,
    gridGutter: nextGrid.gutter,
    gridMargin: nextGrid.margin,
    gridOpacity: nextGrid.opacity,
    gridColor: nextGrid.color,
  };
}

export default function App() {
  // ── Feature visibility ─────────────────────────────────
  const [gridVisible, setGridVisible] = useState(false);
  const [baselineVisible, setBaselineVisible] = useState(false);
  const [guidesActive, setGuidesActive] = useState(false);
  const [measureActive, setMeasureActive] = useState(false);
  const [rulersVisible, setRulersVisible] = useState(false);
  const [cursorCoordsVisible, setCursorCoordsVisible] = useState(false);

  // ── Config ─────────────────────────────────────────────
  const [grid, setGrid] = useState<GridConfig>({ ...DEFAULT_GRID });
  const [baselineSize, setBaselineSize] = useState(DEFAULT_BASELINE.size);
  const [guideColor, setGuideColor] = useState(DEFAULT_GUIDE_COLOR);

  // ── Guides ─────────────────────────────────────────────
  const [guides, setGuides] = useState<Guide[]>([]);
  const nextGuideId = useRef(1);
  const [renamingGuideId, setRenamingGuideId] = useState<number | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

  // ── Measure ────────────────────────────────────────────
  const [lockedElement, setLockedElement] = useState<HTMLElement | null>(null);
  const [measureInfo, setMeasureInfo] = useState<{
    rect: DOMRect;
    margin: { top: number; right: number; bottom: number; left: number };
    padding: { top: number; right: number; bottom: number; left: number };
    tag: string;
    mouseX: number;
    mouseY: number;
  } | null>(null);
  const [distanceInfo, setDistanceInfo] = useState<{
    hGap: { x1: number; x2: number; y: number } | null;
    vGap: { y1: number; y2: number; x: number } | null;
  } | null>(null);

  // ── Cursor ─────────────────────────────────────────────
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });

  // ── Toast ──────────────────────────────────────────────
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Rulers ─────────────────────────────────────────────
  const rulerHRef = useRef<HTMLCanvasElement>(null);
  const rulerVRef = useRef<HTMLCanvasElement>(null);

  // ── Measure layer ref ──────────────────────────────────
  const measureLayerRef = useRef<HTMLDivElement>(null);

  // ── Viewport ───────────────────────────────────────────
  const [viewport, setViewport] = useState({
    w: window.innerWidth,
    h: window.innerHeight,
    dpr: window.devicePixelRatio || 1,
  });

  const anyActive = gridVisible || baselineVisible || guidesActive || measureActive || rulersVisible;
  const mainFeatureActive = gridVisible || guidesActive || measureActive;

  const stateRef = useRef<CaliperState>(DEFAULT_STATE);
  const gridRef = useRef<GridConfig>(DEFAULT_GRID);

  // ── Toast helper ───────────────────────────────────────
  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastVisible(false), 2000);
  }, []);

  const updateStateRef = useCallback((patch: Partial<CaliperState>) => {
    stateRef.current = { ...stateRef.current, ...patch };
    return stateRef.current;
  }, []);

  useEffect(() => {
    gridRef.current = grid;
    stateRef.current = {
      gridVisible,
      baselineVisible,
      guidesActive,
      measureActive,
      rulersVisible,
      ...toGridPatch(grid),
      baselineSize,
      guideColor,
      guideCount: guides.length,
    };
  }, [gridVisible, baselineVisible, guidesActive, measureActive, rulersVisible, grid, baselineSize, guideColor, guides.length]);

  // ── Toggle helpers with toast ──────────────────────────
  const toggleGrid = useCallback((v?: boolean) => {
    const next = v ?? !stateRef.current.gridVisible;
    updateStateRef({ gridVisible: next });
    setGridVisible(next);
    toast(next ? 'Column grid ON' : 'Column grid OFF');
  }, [toast, updateStateRef]);
  const toggleBaseline = useCallback((v?: boolean) => {
    const next = v ?? !stateRef.current.baselineVisible;
    updateStateRef({ baselineVisible: next });
    setBaselineVisible(next);
    toast(next ? 'Baseline grid ON' : 'Baseline grid OFF');
  }, [toast, updateStateRef]);
  const toggleGuides = useCallback((v?: boolean) => {
    const next = v ?? !stateRef.current.guidesActive;
    updateStateRef({ guidesActive: next });
    setGuidesActive(next);
    toast(next ? 'Guide mode ON' : 'Guide mode OFF');
  }, [toast, updateStateRef]);
  const toggleMeasure = useCallback((v?: boolean) => {
    const next = v ?? !stateRef.current.measureActive;
    updateStateRef({ measureActive: next });
    setMeasureActive(next);
    if (!next) {
      setLockedElement(null);
      setMeasureInfo(null);
      setDistanceInfo(null);
    }
    toast(next ? 'Measure mode ON' : 'Measure mode OFF');
  }, [toast, updateStateRef]);
  const toggleRulers = useCallback((v?: boolean) => {
    const next = v ?? !stateRef.current.rulersVisible;
    updateStateRef({ rulersVisible: next });
    setRulersVisible(next);
    toast(next ? 'Rulers ON' : 'Rulers OFF');
  }, [toast, updateStateRef]);

  // ── Message listener ───────────────────────────────────
  useEffect(() => {
    const handler = (msg: CaliperMessage, _sender: any, sendResponse: (r: CaliperState) => void) => {
      switch (msg.action) {
        case 'toggle-grid': toggleGrid(msg.value); break;
        case 'toggle-baseline': toggleBaseline(msg.value); break;
        case 'toggle-guides': toggleGuides(msg.value); break;
        case 'toggle-measure': toggleMeasure(msg.value); break;
        case 'toggle-rulers': toggleRulers(msg.value); break;
        case 'update-grid':
          {
            const nextGrid = {
              ...gridRef.current,
            ...(msg.columns !== undefined && { columns: msg.columns }),
            ...(msg.maxWidth !== undefined && { maxWidth: msg.maxWidth }),
            ...(msg.gutter !== undefined && { gutter: msg.gutter }),
            ...(msg.margin !== undefined && { margin: msg.margin }),
            ...(msg.opacity !== undefined && { opacity: msg.opacity }),
            ...(msg.color !== undefined && { color: msg.color }),
            };
            gridRef.current = nextGrid;
            updateStateRef(toGridPatch(nextGrid));
            setGrid(nextGrid);
          }
          break;
        case 'update-baseline':
          if (msg.size !== undefined) {
            updateStateRef({ baselineSize: msg.size });
            setBaselineSize(msg.size);
          }
          break;
        case 'update-guide-color':
          if (msg.color !== undefined) {
            updateStateRef({ guideColor: msg.color });
            setGuideColor(msg.color);
          }
          break;
        case 'clear-guides':
          updateStateRef({ guideCount: 0 });
          setGuides([]);
          saveGuides(hostname, []);
          toast('All guides cleared');
          break;
        case 'apply-preset': {
          const p = msg.preset;
          if (p in GRID_PRESETS) {
            const nextGrid = { ...gridRef.current, ...GRID_PRESETS[p] };
            gridRef.current = nextGrid;
            updateStateRef({ ...toGridPatch(nextGrid), gridVisible: true });
            setGrid(nextGrid);
            setGridVisible(true);
            toast(`Preset: ${p}`);
          } else if (p in BASELINE_PRESETS) {
            updateStateRef({ baselineSize: BASELINE_PRESETS[p], baselineVisible: true });
            setBaselineSize(BASELINE_PRESETS[p]);
            setBaselineVisible(true);
            toast(`Baseline: ${p}`);
          }
          break;
        }
        case 'get-state':
          break;
      }
      sendResponse(stateRef.current);
      return false;
    };

    browser.runtime.onMessage.addListener(handler);
    return () => browser.runtime.onMessage.removeListener(handler);
  }, [toggleGrid, toggleBaseline, toggleGuides, toggleMeasure, toggleRulers, toast, updateStateRef]);

  // ── Load saved guides ──────────────────────────────────
  useEffect(() => {
    loadGuides(hostname).then(saved => {
      if (saved.length > 0) {
        setGuides(saved);
        nextGuideId.current = Math.max(...saved.map(g => g.id)) + 1;
        updateStateRef({ guideCount: saved.length });
      }
    });
  }, [updateStateRef]);

  // ── Persist guides on change ───────────────────────────
  const guidesRef = useRef(guides);
  useEffect(() => {
    guidesRef.current = guides;
    updateStateRef({ guideCount: guides.length });
    saveGuides(hostname, guides);
  }, [guides, updateStateRef]);

  // ── Keyboard listener ──────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).matches('input, textarea, select, [contenteditable]')) return;

      if (e.key === 'c' || e.key === 'C') {
        if (!mainFeatureActive) return;
        setCursorCoordsVisible(prev => !prev);
      }
      if (e.key === 'Escape') {
        if (measureActive) { toggleMeasure(false); return; }
        if (guidesActive) { toggleGuides(false); return; }
        if (gridVisible) toggleGrid(false);
        if (baselineVisible) toggleBaseline(false);
        if (rulersVisible) toggleRulers(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mainFeatureActive, measureActive, guidesActive, gridVisible, baselineVisible, rulersVisible, toggleMeasure, toggleGuides, toggleGrid, toggleBaseline, toggleRulers]);

  // ── Mouse move (cursor coords + measure) ───────────────
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });

      if (!measureActive) return;

      // elementFromPoint trick — temporarily disable pointer events on our layer
      const layer = measureLayerRef.current;
      if (layer) layer.style.pointerEvents = 'none';
      const target = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      if (layer) layer.style.pointerEvents = '';

      if (!target || target.closest('#caliper-root') || target.closest('[data-caliper]')) {
        if (!lockedElement) {
          setMeasureInfo(null);
          setDistanceInfo(null);
        }
        return;
      }

      const rect = target.getBoundingClientRect();
      const cs = getComputedStyle(target);
      const tag = target.tagName.toLowerCase();
      const id = target.id ? `#${target.id}` : '';
      const cls = Array.from(target.classList).filter(c => !c.startsWith('caliper')).slice(0, 2).map(c => `.${c}`).join('');

      setMeasureInfo({
        rect,
        margin: {
          top: parseFloat(cs.marginTop) || 0,
          right: parseFloat(cs.marginRight) || 0,
          bottom: parseFloat(cs.marginBottom) || 0,
          left: parseFloat(cs.marginLeft) || 0,
        },
        padding: {
          top: parseFloat(cs.paddingTop) || 0,
          right: parseFloat(cs.paddingRight) || 0,
          bottom: parseFloat(cs.paddingBottom) || 0,
          left: parseFloat(cs.paddingLeft) || 0,
        },
        tag: `<${tag}${id}${cls}>`,
        mouseX: e.clientX,
        mouseY: e.clientY,
      });

      // Distance to locked element
      if (lockedElement && lockedElement !== target) {
        const lr = lockedElement.getBoundingClientRect();
        const hGap = lr.right <= rect.left
          ? { x1: lr.right, x2: rect.left, y: (Math.max(lr.top, rect.top) + Math.min(lr.bottom, rect.bottom)) / 2 }
          : rect.right <= lr.left
            ? { x1: rect.right, x2: lr.left, y: (Math.max(lr.top, rect.top) + Math.min(lr.bottom, rect.bottom)) / 2 }
            : null;
        const vGap = lr.bottom <= rect.top
          ? { y1: lr.bottom, y2: rect.top, x: (Math.max(lr.left, rect.left) + Math.min(lr.right, rect.right)) / 2 }
          : rect.bottom <= lr.top
            ? { y1: rect.bottom, y2: lr.top, x: (Math.max(lr.left, rect.left) + Math.min(lr.right, rect.right)) / 2 }
            : null;
        setDistanceInfo({ hGap, vGap });
      } else {
        setDistanceInfo(null);
      }
    };

    document.addEventListener('mousemove', onMove);
    return () => document.removeEventListener('mousemove', onMove);
  }, [measureActive, lockedElement]);

  // ── Measure click (lock/unlock) ────────────────────────
  useEffect(() => {
    if (!measureActive) return;
    const onClick = (e: MouseEvent) => {
      const layer = measureLayerRef.current;
      if (layer) layer.style.pointerEvents = 'none';
      const target = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      if (layer) layer.style.pointerEvents = '';

      if (!target || target.closest('#caliper-root') || target.closest('[data-caliper]')) return;

      setLockedElement(prev => {
        if (prev === target) {
          toast('Element unlocked');
          return null;
        }
        toast('Element locked — hover another to measure distance');
        return target;
      });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [measureActive, toast]);

  // ── Window resize ──────────────────────────────────────
  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio || 1 });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // ── Draw rulers ────────────────────────────────────────
  useEffect(() => {
    if (!rulersVisible) return;
    drawRulers();
  }, [rulersVisible, viewport]);

  function drawRulers() {
    const dpr = viewport.dpr;
    const vw = viewport.w;
    const vh = viewport.h;

    const hCanvas = rulerHRef.current;
    const vCanvas = rulerVRef.current;
    if (!hCanvas || !vCanvas) return;

    hCanvas.width = vw * dpr;
    hCanvas.height = 20 * dpr;
    hCanvas.style.width = `${vw}px`;
    hCanvas.style.height = '20px';
    const hCtx = hCanvas.getContext('2d')!;
    hCtx.scale(dpr, dpr);
    hCtx.clearRect(0, 0, vw, 20);
    hCtx.fillStyle = 'rgba(13,13,18,0.85)';
    hCtx.fillRect(0, 0, vw, 20);
    hCtx.fillStyle = '#888';
    hCtx.strokeStyle = '#555';
    hCtx.font = '9px monospace';
    hCtx.textBaseline = 'top';
    for (let x = 0; x <= vw; x += 10) {
      const h = x % 100 === 0 ? 12 : x % 50 === 0 ? 8 : 4;
      hCtx.beginPath();
      hCtx.moveTo(x, 20);
      hCtx.lineTo(x, 20 - h);
      hCtx.stroke();
      if (x % 100 === 0 && x > 0) hCtx.fillText(String(x), x + 2, 2);
    }

    vCanvas.width = 20 * dpr;
    vCanvas.height = vh * dpr;
    vCanvas.style.width = '20px';
    vCanvas.style.height = `${vh}px`;
    const vCtx = vCanvas.getContext('2d')!;
    vCtx.scale(dpr, dpr);
    vCtx.clearRect(0, 0, 20, vh);
    vCtx.fillStyle = 'rgba(13,13,18,0.85)';
    vCtx.fillRect(0, 0, 20, vh);
    vCtx.fillStyle = '#888';
    vCtx.strokeStyle = '#555';
    vCtx.font = '9px monospace';
    for (let y = 0; y <= vh; y += 10) {
      const w = y % 100 === 0 ? 12 : y % 50 === 0 ? 8 : 4;
      vCtx.beginPath();
      vCtx.moveTo(20, y);
      vCtx.lineTo(20 - w, y);
      vCtx.stroke();
      if (y % 100 === 0 && y > 0) {
        vCtx.save();
        vCtx.translate(2, y + 2);
        vCtx.rotate(-Math.PI / 2);
        vCtx.fillText(String(y), 0, 0);
        vCtx.restore();
      }
    }
  }

  // ── Guide handlers ─────────────────────────────────────
  const handleGuideLayerClick = useCallback((e: React.MouseEvent) => {
    if (!guidesActive) return;
    if ((e.target as HTMLElement).closest('.caliper-guide')) return;
    const type: 'h' | 'v' = e.shiftKey ? 'v' : 'h';
    const pos = type === 'h' ? e.clientY : e.clientX;
    const id = nextGuideId.current++;
    setGuides(prev => [...prev, { id, type, position: pos, name: '' }]);
  }, [guidesActive]);

  const handleGuideDrag = useCallback((guideId: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const guide = guidesRef.current.find(g => g.id === guideId);
    if (!guide) return;

    const onMove = (ev: MouseEvent) => {
      const newPos = guide.type === 'h' ? ev.clientY : ev.clientX;
      setGuides(prev => prev.map(g => g.id === guideId ? { ...g, position: newPos } : g));
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, []);

  const handleGuideDoubleClick = useCallback((guideId: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setGuides(prev => prev.filter(g => g.id !== guideId));
    toast('Guide removed');
  }, [toast]);

  const handleGuideContextMenu = useCallback((guideId: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const currentGuide = guidesRef.current.find((guide) => guide.id === guideId);
    setRenamingGuideId(guideId);
    setRenameDraft(currentGuide?.name ?? '');
  }, []);

  const commitGuideRename = useCallback((guideId: number) => {
    const nextName = renameDraft.trim();
    setGuides((prev) => prev.map((guide) => guide.id === guideId ? { ...guide, name: nextName } : guide));
    setRenamingGuideId(null);
    setRenameDraft('');
  }, [renameDraft]);

  const cancelGuideRename = useCallback(() => {
    setRenamingGuideId(null);
    setRenameDraft('');
  }, []);

  // ── Render ─────────────────────────────────────────────
  const gridRgb = hexToRgb(grid.color);

  // Tooltip position
  let tooltipStyle: React.CSSProperties = { display: 'none' };
  if (measureInfo) {
    let tx = measureInfo.mouseX + 14;
    let ty = measureInfo.mouseY + 14;
    if (tx + 220 > viewport.w) tx = measureInfo.mouseX - 220;
    if (ty + 100 > viewport.h) ty = measureInfo.mouseY - 100;
    tooltipStyle = { display: 'block', left: tx, top: ty };
  }

  const { rect: mRect, margin: mMar, padding: mPad } = measureInfo ?? { rect: null, margin: null, padding: null };

  return (
    <>
      {/* ── Column Grid ──────────────────────────────── */}
      <div
        id="caliper-grid-overlay"
        className={gridVisible ? 'caliper-visible' : ''}
      >
        <div
          id="caliper-grid-inner"
          style={{
            maxWidth: grid.maxWidth > 0 ? `${grid.maxWidth}px` : '100%',
            gap: `${grid.gutter}px`,
            padding: `0 ${grid.margin}px`,
          }}
        >
          {Array.from({ length: grid.columns }, (_, i) => (
            <div
              key={i}
              className="caliper-col"
              style={{
                background: `rgba(${gridRgb}, ${grid.opacity})`,
                borderLeft: `1px solid rgba(${gridRgb}, ${grid.opacity * 0.6})`,
                borderRight: `1px solid rgba(${gridRgb}, ${grid.opacity * 0.6})`,
              }}
            />
          ))}
        </div>
      </div>

      {/* ── Baseline Grid ────────────────────────────── */}
      <div
        id="caliper-baseline-overlay"
        className={baselineVisible ? 'caliper-visible' : ''}
        style={{
          backgroundImage: `repeating-linear-gradient(to bottom, rgba(${gridRgb}, 0.06) 0px, rgba(${gridRgb}, 0.06) 1px, transparent 1px, transparent ${baselineSize}px)`,
        }}
      />

      {/* ── Rulers ───────────────────────────────────── */}
      <canvas
        ref={rulerHRef}
        id="caliper-ruler-h"
        className={`caliper-ruler ${rulersVisible ? 'caliper-visible' : ''}`}
      />
      <canvas
        ref={rulerVRef}
        id="caliper-ruler-v"
        className={`caliper-ruler ${rulersVisible ? 'caliper-visible' : ''}`}
      />

      {/* ── Guides Layer ─────────────────────────────── */}
      <div
        id="caliper-guides-layer"
        className={guidesActive ? 'caliper-guide-mode' : ''}
        onClick={handleGuideLayerClick}
      >
        {guides.map(g => (
          <div
            key={g.id}
            className={`caliper-guide caliper-guide-${g.type}`}
            style={g.type === 'h'
              ? { top: `${g.position}px`, left: 0, background: guideColor }
              : { left: `${g.position}px`, top: 0, background: guideColor }
            }
            onMouseDown={(e) => handleGuideDrag(g.id, e)}
            onDoubleClick={(e) => handleGuideDoubleClick(g.id, e)}
            onContextMenu={(e) => handleGuideContextMenu(g.id, e)}
          >
            <div className="caliper-guide-label" style={{ color: guideColor }}>
              {renamingGuideId === g.id ? (
                <input
                  autoFocus
                  className="caliper-guide-input"
                  value={renameDraft}
                  onBlur={() => commitGuideRename(g.id)}
                  onChange={(e) => setRenameDraft(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  onContextMenu={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitGuideRename(g.id);
                    if (e.key === 'Escape') cancelGuideRename();
                  }}
                />
              ) : (
                g.name || `${Math.round(g.position)}px`
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ── Measure Layer ────────────────────────────── */}
      <div
        ref={measureLayerRef}
        id="caliper-measure-layer"
        className={measureActive ? 'caliper-measure-active' : ''}
      >
        {mRect && mMar && (
          <div
            id="caliper-measure-margin"
            style={{
              display: 'block',
              left: mRect.left - mMar.left,
              top: mRect.top - mMar.top,
              width: mRect.width + mMar.left + mMar.right,
              height: mRect.height + mMar.top + mMar.bottom,
            }}
          />
        )}
        {mRect && (
          <div
            id="caliper-measure-box"
            style={{
              display: 'block',
              left: mRect.left,
              top: mRect.top,
              width: mRect.width,
              height: mRect.height,
            }}
          />
        )}
        {mRect && mPad && (
          <div
            id="caliper-measure-padding"
            style={{
              display: 'block',
              left: mRect.left + mPad.left,
              top: mRect.top + mPad.top,
              width: mRect.width - mPad.left - mPad.right,
              height: mRect.height - mPad.top - mPad.bottom,
            }}
          />
        )}
        {measureInfo && (
          <div id="caliper-measure-tooltip" style={tooltipStyle}>
            {measureInfo.tag}<br />
            {Math.round(measureInfo.rect.width)} × {Math.round(measureInfo.rect.height)}
            {(measureInfo.padding.top || measureInfo.padding.right || measureInfo.padding.bottom || measureInfo.padding.left) ? (
              <><br />pad: {measureInfo.padding.top} {measureInfo.padding.right} {measureInfo.padding.bottom} {measureInfo.padding.left}</>
            ) : null}
            {(measureInfo.margin.top || measureInfo.margin.right || measureInfo.margin.bottom || measureInfo.margin.left) ? (
              <><br />mar: {measureInfo.margin.top} {measureInfo.margin.right} {measureInfo.margin.bottom} {measureInfo.margin.left}</>
            ) : null}
          </div>
        )}

        {/* Distance lines */}
        {distanceInfo?.hGap && (() => {
          const { x1, x2, y } = distanceInfo.hGap;
          const dist = Math.round(x2 - x1);
          return (
            <div className="caliper-dist-line caliper-dist-h" style={{ left: x1, top: y, width: dist }}>
              <span className="caliper-dist-label">{dist}px</span>
            </div>
          );
        })()}
        {distanceInfo?.vGap && (() => {
          const { y1, y2, x } = distanceInfo.vGap;
          const dist = Math.round(y2 - y1);
          return (
            <div className="caliper-dist-line caliper-dist-v" style={{ left: x, top: y1, height: dist }}>
              <span className="caliper-dist-label">{dist}px</span>
            </div>
          );
        })()}
      </div>

      {/* ── Viewport Info Bar ────────────────────────── */}
      <div
        id="caliper-viewport-bar"
        className={anyActive ? 'caliper-visible' : ''}
      >
        {viewport.w} × {viewport.h}  ·  {getBreakpoint(viewport.w)}  ·  {viewport.dpr}x
      </div>

      {/* ── Cursor Coordinates ───────────────────────── */}
      {cursorCoordsVisible && mainFeatureActive && (
        <div
          id="caliper-cursor-coords"
          className="caliper-visible"
          style={{ left: cursorPos.x + 16, top: cursorPos.y - 24 }}
        >
          {cursorPos.x}, {cursorPos.y}
        </div>
      )}

      {/* ── Toast ────────────────────────────────────── */}
      <div
        id="caliper-toast"
        className={toastVisible ? 'caliper-toast-show' : ''}
      >
        {toastMsg}
      </div>
    </>
  );
}
