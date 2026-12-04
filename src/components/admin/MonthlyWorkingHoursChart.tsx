'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, Check, ChevronDown, Clock, PauseCircle, TrendingUp, Users } from 'lucide-react';
import { useGetAdminMonthlyHoursQuery, MonthlyWorkItem } from '@/store/api/attendanceApi';
import { useListUsersQuery } from '@/store/api/usersApi';
import { useAppSelector } from '@/store/hooks';
import { Skeleton } from '@/components/common/Skeleton';

interface DropdownOption {
  value: string;
  label: string;
}

interface RoundedDropdownProps {
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  icon?: React.ReactNode;
  ariaLabel: string;
  minWidthClass?: string;
}

function RoundedDropdown({
  value,
  options,
  onChange,
  icon,
  ariaLabel,
  minWidthClass = 'min-w-[96px]',
}: RoundedDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const selected = options.find((o) => o.value === value) || options[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={ariaLabel}
        aria-expanded={open}
        className={`inline-flex items-center justify-between gap-2 bg-[#0D1228] border ${
          open ? 'border-[#7547FF] ring-2 ring-[#7547FF]/25' : 'border-[#252F55] hover:border-[#7547FF]/60'
        } text-white text-xs font-semibold rounded-xl px-3 py-2 transition-all cursor-pointer ${minWidthClass}`}
      >
        <span className="flex items-center gap-2 truncate">
          {icon}
          <span className="truncate">{selected?.label}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#A6B1D0] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-[#9B7BFF]' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 mt-1.5 w-full min-w-[130px] max-h-60 overflow-y-auto no-scrollbar rounded-2xl bg-[#141B35] border border-[#252F55] shadow-2xl p-1.5 z-40"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-left transition-colors ${
                  isSelected
                    ? 'bg-[#5528F5] text-white'
                    : 'text-[#A6B1D0] hover:bg-[#192343] hover:text-white'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface MonthlyWorkingHoursChartProps {
  /** Lock chart to a specific employee (used on /users/[id]). Omit for Admin Dashboard selector. */
  fixedUserId?: string;
  employeeName?: string;
  showUserSelector?: boolean;
}

function formatHrsMin(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  return `${hrs}Hrs ${mins}Min`;
}

function formatAxisTick(value: number): string {
  if (value === 0) return '0h';
  if (value < 1) return `${Math.round(value * 60)}m`;
  return Number.isInteger(value) ? `${value}h` : `${value.toFixed(1)}h`;
}

/** Compute a clean Y-axis upper bound and 5 evenly spaced ticks */
function computeScale(maxHours: number) {
  if (maxHours <= 0) {
    return { maxTick: 10, ticks: [0, 2.5, 5, 7.5, 10] };
  }
  const candidates = [0.5, 1, 2, 4, 8, 12, 20, 40, 80, 120, 160, 200, 240, 300, 400, 600, 800, 1000];
  let niceMax = candidates.find((c) => c >= maxHours * 1.15);
  if (!niceMax) {
    niceMax = Math.ceil((maxHours * 1.2) / 100) * 100;
  }
  const step = niceMax / 4;
  return {
    maxTick: niceMax,
    ticks: [0, step, step * 2, step * 3, niceMax],
  };
}

/** Build smooth cubic bezier SVG path across bar tops */
function buildSmoothPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export function MonthlyWorkingHoursChart({
  fixedUserId,
  employeeName,
  showUserSelector = false,
}: MonthlyWorkingHoursChartProps) {
  const { user: currentUser } = useAppSelector((state) => state.auth);
  const theme = useAppSelector((state) => state.ui.theme);
  const isAdmin = currentUser?.role === 'admin';

  const currentDate = useMemo(() => new Date(), []);
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;
  const tzOffsetMinutes = useMemo(() => -new Date().getTimezoneOffset(), []);

  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedUserId, setSelectedUserId] = useState<string>(fixedUserId || '');
  const [rangeMode, setRangeMode] = useState<'6m' | '12m'>('6m');
  const [hoveredMonth, setHoveredMonth] = useState<MonthlyWorkItem | null>(null);

  const effectiveUserId = fixedUserId ?? (selectedUserId || undefined);

  const { data: usersData } = useListUsersQuery(
    { page: 1, page_size: 100 },
    { skip: !showUserSelector || !isAdmin }
  );

  const { data: monthlyData, isLoading, isFetching } = useGetAdminMonthlyHoursQuery(
    {
      year: selectedYear,
      user_id: effectiveUserId,
      tz_offset_minutes: tzOffsetMinutes,
    },
    { skip: !isAdmin, refetchOnMountOrArgChange: true }
  );

  const employees = usersData?.items || [];
  const allMonths = monthlyData?.months || [];

  // Choose 6-month sliding window (matching clean scorecard bars) or full 12 months
  const visibleMonths = useMemo(() => {
    if (allMonths.length === 0) return [];
    if (rangeMode === '12m') return allMonths;

    // For current year, show the 6-month window ending on current month (min Jan..Jun)
    const endIdx = selectedYear === currentYear ? Math.max(6, currentMonth) : 12;
    const startIdx = Math.max(0, endIdx - 6);
    return allMonths.slice(startIdx, endIdx);
  }, [allMonths, rangeMode, selectedYear, currentYear, currentMonth]);

  // Scorecard summary metrics
  const totalWorkingSec = monthlyData?.total_working_seconds || 0;
  const totalPauseSec = monthlyData?.total_pause_seconds || 0;
  const totalSessions = monthlyData?.total_sessions || 0;
  const combinedSec = totalWorkingSec + totalPauseSec;
  const efficiencyPct = combinedSec > 0 ? Math.round((totalWorkingSec / combinedSec) * 1000) / 10 : 0;

  const peakMonth = useMemo(() => {
    if (allMonths.length === 0) return null;
    return allMonths.reduce((best, cur) =>
      cur.working_seconds > best.working_seconds ? cur : best
    );
  }, [allMonths]);

  // SVG Chart geometry
  const svgWidth = 680;
  const svgHeight = 270;
  const padLeft = 48;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 34;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  const maxStackedHours = useMemo(() => {
    return visibleMonths.reduce((m, item) => {
      const totalHrs = (item.working_seconds + item.pause_seconds) / 3600;
      return Math.max(m, totalHrs);
    }, 0);
  }, [visibleMonths]);

  const { maxTick, ticks } = useMemo(() => computeScale(maxStackedHours), [maxStackedHours]);

  const barMetrics = useMemo(() => {
    const count = visibleMonths.length || 1;
    const slotW = plotW / count;
    const barW = Math.min(rangeMode === '6m' ? 54 : 30, slotW * 0.56);

    return visibleMonths.map((item, idx) => {
      const workHrs = item.working_seconds / 3600;
      const pauseHrs = item.pause_seconds / 3600;
      const totalHrs = workHrs + pauseHrs;

      const workH = (workHrs / maxTick) * plotH;
      const pauseH = (pauseHrs / maxTick) * plotH;
      const totalH = workH + pauseH;

      const cx = padLeft + slotW * idx + slotW / 2;
      const x = cx - barW / 2;
      const baseY = padTop + plotH;
      const workY = baseY - workH;
      const pauseY = workY - pauseH;
      const topY = baseY - totalH;

      return {
        item,
        cx,
        x,
        barW,
        baseY,
        workY,
        workH,
        pauseY,
        pauseH,
        topY,
        totalHrs,
      };
    });
  }, [visibleMonths, plotW, plotH, maxTick, rangeMode]);

  const trendPath = useMemo(() => {
    const pts = barMetrics.map((b) => ({ x: b.cx, y: b.topY }));
    return buildSmoothPath(pts);
  }, [barMetrics]);

  const selectedEmployeeLabel = useMemo(() => {
    if (employeeName) return employeeName;
    if (!effectiveUserId) return 'All Employees';
    const found = employees.find((e) => e.id === effectiveUserId);
    return found ? `${found.first_name} ${found.last_name}` : 'Selected Employee';
  }, [employeeName, effectiveUserId, employees]);

  if (!isAdmin) return null;

  const yearOptions = [currentYear, currentYear - 1, currentYear - 2];
  const gridStroke = theme === 'light' ? '#E2E8F0' : '#252F55';
  const labelFill = theme === 'light' ? '#64748B' : '#929DB5';
  const trendStroke = theme === 'light' ? '#5528F5' : '#9B7BFF';

  return (
    <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-4 sm:p-6 shadow-xl space-y-5">
      {/* ── Header & Filters ────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-[#5528F5]/15 border border-[#5528F5]/30 flex items-center justify-center text-[#9B7BFF] shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
              Monthly Working Hours
            </h3>
            <p className="text-xs text-[#A6B1D0]">
              {selectedEmployeeLabel} &bull; {selectedYear} Utilization Scorecard
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {showUserSelector && (
            <RoundedDropdown
              value={selectedUserId}
              ariaLabel="Filter by employee"
              minWidthClass="min-w-[160px] max-w-[210px]"
              icon={<Users className="w-3.5 h-3.5 text-[#9B7BFF] shrink-0" />}
              onChange={(val) => {
                setSelectedUserId(val);
                setHoveredMonth(null);
              }}
              options={[
                { value: '', label: 'All Employees' },
                ...employees.map((emp) => ({
                  value: emp.id,
                  label: `${emp.first_name} ${emp.last_name}`,
                })),
              ]}
            />
          )}

          {/* Year Selector */}
          <RoundedDropdown
            value={String(selectedYear)}
            ariaLabel="Select year"
            minWidthClass="min-w-[90px]"
            onChange={(val) => {
              setSelectedYear(Number(val));
              setHoveredMonth(null);
            }}
            options={yearOptions.map((yr) => ({
              value: String(yr),
              label: String(yr),
            }))}
          />

          {/* 6M / 12M Range Switch */}
          <div className="inline-flex p-0.5 rounded-xl bg-[#0D1228] border border-[#252F55]">
            <button
              type="button"
              onClick={() => setRangeMode('6m')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                rangeMode === '6m'
                  ? 'bg-[#5528F5] text-white'
                  : 'text-[#A6B1D0] hover:text-white'
              }`}
            >
              6M
            </button>
            <button
              type="button"
              onClick={() => setRangeMode('12m')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                rangeMode === '12m'
                  ? 'bg-[#5528F5] text-white'
                  : 'text-[#A6B1D0] hover:text-white'
              }`}
            >
              12M
            </button>
          </div>
        </div>
      </div>

      {/* ── Scorecard Metrics Strip (inspired by demo header card) ──────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#0D1228] border border-[#252F55]/80 rounded-2xl p-3.5 sm:p-4">
        <div className="space-y-0.5">
          <span className="text-[11px] font-semibold text-[#10B981] flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>Working ({selectedYear})</span>
          </span>
          <div className="text-sm sm:text-base font-extrabold text-white">
            {isLoading ? <Skeleton className="h-5 w-20" /> : formatHrsMin(totalWorkingSec)}
          </div>
        </div>

        <div className="space-y-0.5">
          <span className="text-[11px] font-semibold text-[#F59E0B] flex items-center gap-1">
            <PauseCircle className="w-3 h-3" />
            <span>Paused Time</span>
          </span>
          <div className="text-sm sm:text-base font-extrabold text-white">
            {isLoading ? <Skeleton className="h-5 w-16" /> : formatHrsMin(totalPauseSec)}
          </div>
        </div>

        <div className="space-y-0.5">
          <span className="text-[11px] font-semibold text-[#38BDF8] flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>Peak Month</span>
          </span>
          <div className="text-sm sm:text-base font-extrabold text-white truncate">
            {isLoading ? (
              <Skeleton className="h-5 w-20" />
            ) : peakMonth && peakMonth.working_seconds > 0 ? (
              `${peakMonth.short_name} (${peakMonth.working_hours}h)`
            ) : (
              'N/A'
            )}
          </div>
        </div>

        <div className="space-y-0.5">
          <span className="text-[11px] font-semibold text-[#9B7BFF] block">
            Efficiency ({totalSessions} shifts)
          </span>
          <div className="text-sm sm:text-base font-extrabold text-[#9B7BFF]">
            {isLoading ? <Skeleton className="h-5 w-14" /> : `${efficiencyPct}%`}
          </div>
        </div>
      </div>

      {/* ── Legend & Active Tooltip Readout ─────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-[#A6B1D0] font-medium">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#10B981]" />
            <span>Working Hours</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#A6B1D0] font-medium">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#F59E0B]" />
            <span>Pause Hours</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#A6B1D0] font-medium">
            <span className="w-3 h-0.5 rounded-full bg-[#7547FF]" />
            <span>Trend</span>
          </span>
        </div>

        {hoveredMonth ? (
          <div className="px-3 py-1 rounded-xl bg-[#0D1228] border border-[#7547FF]/40 text-[11px] font-semibold text-white flex flex-wrap items-center gap-2">
            <span className="text-[#9B7BFF] font-bold">{hoveredMonth.month_name}:</span>
            <span className="text-[#10B981]">{formatHrsMin(hoveredMonth.working_seconds)}</span>
            {hoveredMonth.pause_seconds > 0 && (
              <span className="text-[#F59E0B]">
                (Pause: {formatHrsMin(hoveredMonth.pause_seconds)})
              </span>
            )}
            <span className="text-[#A6B1D0]">
              &bull; {hoveredMonth.sessions_count}{' '}
              {hoveredMonth.sessions_count === 1 ? 'shift' : 'shifts'}
            </span>
          </div>
        ) : (
          <span className="text-[11px] text-[#64748B]">
            {isFetching ? 'Refreshing chart...' : 'Hover or tap a bar for exact duration'}
          </span>
        )}
      </div>

      {/* ── Bar Graph + Trend Curve (Responsive SVG) ────────────────────── */}
      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : (
        <div className="w-full overflow-x-auto no-scrollbar">
          <div className="min-w-[460px]">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-auto select-none"
              role="img"
              aria-label={`Monthly working hours bar chart for ${selectedEmployeeLabel} in ${selectedYear}`}
            >
              {/* Horizontal Grid Lines & Y-Axis Ticks */}
              {ticks.map((tickVal) => {
                const y = padTop + plotH - (tickVal / maxTick) * plotH;
                return (
                  <g key={tickVal}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={svgWidth - padRight}
                      y2={y}
                      stroke={gridStroke}
                      strokeWidth="1"
                      strokeDasharray={tickVal === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      fill={labelFill}
                      fontSize="11"
                      fontWeight="600"
                    >
                      {formatAxisTick(tickVal)}
                    </text>
                  </g>
                );
              })}

              {/* Vertical Y-Axis Line */}
              <line
                x1={padLeft}
                y1={padTop}
                x2={padLeft}
                y2={padTop + plotH}
                stroke={gridStroke}
                strokeWidth="1"
              />

              {/* Stacked Bars (Emerald Working + Amber Pause cap) */}
              {barMetrics.map((b) => {
                const isActive = hoveredMonth?.month === b.item.month;
                const hasWork = b.workH > 0;
                const hasPause = b.pauseH > 0;

                return (
                  <g
                    key={b.item.month}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredMonth(b.item)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    onClick={() =>
                      setHoveredMonth((prev) =>
                        prev?.month === b.item.month ? null : b.item
                      )
                    }
                  >
                    {/* Invisible full-column hit target for easy hover/tap */}
                    <rect
                      x={b.x - 8}
                      y={padTop}
                      width={b.barW + 16}
                      height={plotH + padBottom}
                      fill="transparent"
                    />

                    {/* Subtle column highlight when hovered */}
                    {isActive && (
                      <rect
                        x={b.x - 4}
                        y={padTop}
                        width={b.barW + 8}
                        height={plotH}
                        rx="6"
                        fill={trendStroke}
                        fillOpacity="0.08"
                      />
                    )}

                    {/* Working Hours Bar (Emerald) */}
                    {hasWork && (
                      <rect
                        x={b.x}
                        y={b.workY}
                        width={b.barW}
                        height={Math.max(2, b.workH)}
                        rx={hasPause ? '0' : '4'}
                        fill={isActive ? '#34D399' : '#10B981'}
                      />
                    )}

                    {/* Pause Hours Stacked Cap (Amber) */}
                    {hasPause && (
                      <rect
                        x={b.x}
                        y={b.pauseY}
                        width={b.barW}
                        height={Math.max(2, b.pauseH)}
                        rx="3"
                        fill={isActive ? '#FBBF24' : '#F59E0B'}
                      />
                    )}

                    {/* Value label above bar if non-zero */}
                    {b.totalHrs > 0 && (
                      <text
                        x={b.cx}
                        y={Math.max(padTop + 10, b.topY - 8)}
                        textAnchor="middle"
                        fill={isActive ? trendStroke : labelFill}
                        fontSize="10"
                        fontWeight="700"
                      >
                        {b.item.working_hours >= 1
                          ? `${b.item.working_hours.toFixed(1)}h`
                          : `${Math.round(b.item.working_seconds / 60)}m`}
                      </text>
                    )}

                    {/* Month Name X-Axis Label */}
                    <text
                      x={b.cx}
                      y={svgHeight - 10}
                      textAnchor="middle"
                      fill={isActive ? trendStroke : labelFill}
                      fontSize="11"
                      fontWeight={isActive ? '700' : '600'}
                    >
                      {rangeMode === '6m' ? b.item.month_name : b.item.short_name}
                    </text>
                  </g>
                );
              })}

              {/* Smooth Trend Line connecting bar tops (just like demo scorecard) */}
              {barMetrics.some((b) => b.totalHrs > 0) && (
                <>
                  <path
                    d={trendPath}
                    fill="none"
                    stroke={trendStroke}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  {barMetrics.map((b) => (
                    <circle
                      key={`dot-${b.item.month}`}
                      cx={b.cx}
                      cy={b.topY}
                      r={hoveredMonth?.month === b.item.month ? 5 : 3.5}
                      fill="#FFFFFF"
                      stroke={trendStroke}
                      strokeWidth="2.2"
                      className="pointer-events-none"
                    />
                  ))}
                </>
              )}
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
