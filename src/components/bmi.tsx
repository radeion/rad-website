"use client";

import { useEffect, useState, type CSSProperties } from "react";
import styles from "./bmi.module.css";

export type PatientBmiInput = {
  patientId: string;
  weightKg: number;
  heightCm: number;
};

export type BmiCategory = "Underweight" | "Normal" | "Overweight" | "Obesity";

export type BmiMetrics = PatientBmiInput & {
  bmi: number;
  bmiScore: number;
  category: BmiCategory;
  categoryColor: string;
};

export type BmiCategoryStat = {
  category: BmiCategory;
  range: string;
  percent: number;
  color: string;
};

export type BmiTrendPoint = {
  period: string;
  bmi: number;
};

const OPTIMAL_BMI_MIDPOINT = 21.7;

export const STATIC_PATIENT_BMI: PatientBmiInput = {
  patientId: "RAD-PT-2048",
  weightKg: 72.6,
  heightCm: 175,
};

export const BMI_CATEGORY_DISTRIBUTION: BmiCategoryStat[] = [
  { category: "Underweight", range: "< 18.5", percent: 12, color: "#4c91ff" },
  { category: "Normal", range: "18.5–24.9", percent: 48, color: "#58d8b4" },
  { category: "Overweight", range: "25–29.9", percent: 26, color: "#ffc66d" },
  { category: "Obesity", range: "30+", percent: 14, color: "#9b6cff" },
];

export const BMI_TREND_DATA: BmiTrendPoint[] = [
  { period: "Jan", bmi: 23.8 },
  { period: "Feb", bmi: 24.1 },
  { period: "Mar", bmi: 24.6 },
  { period: "Apr", bmi: 25.0 },
  { period: "May", bmi: 24.7 },
  { period: "Jun", bmi: 24.3 },
  { period: "Jul", bmi: 25.2 },
  { period: "Aug", bmi: 24.8 },
  { period: "Sep", bmi: 24.5 },
  { period: "Oct", bmi: 24.2 },
  { period: "Nov", bmi: 23.9 },
  { period: "Dec", bmi: 23.7 },
];

const LINE_VISIBLE_POINTS = 6;
const LINE_TICK_MS = 2400;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function classifyBmi(bmi: number): {
  category: BmiCategory;
  categoryColor: string;
} {
  if (bmi < 18.5) {
    return { category: "Underweight", categoryColor: "#4c91ff" };
  }
  if (bmi < 25) {
    return { category: "Normal", categoryColor: "#58d8b4" };
  }
  if (bmi < 30) {
    return { category: "Overweight", categoryColor: "#ffc66d" };
  }
  return { category: "Obesity", categoryColor: "#9b6cff" };
}

export function calculateBmiMetrics(input: PatientBmiInput): BmiMetrics {
  const heightMeters = input.heightCm / 100;
  const rawBmi = input.weightKg / (heightMeters * heightMeters);
  const bmi = Math.round(rawBmi * 10) / 10;
  const bmiScore = Math.round(
    clamp(100 - Math.abs(rawBmi - OPTIMAL_BMI_MIDPOINT) * 5.2, 0, 100),
  );
  const { category, categoryColor } = classifyBmi(rawBmi);

  return {
    ...input,
    bmi,
    bmiScore,
    category,
    categoryColor,
  };
}

function BmiBarChartCard({ metrics }: { metrics: BmiMetrics }) {
  const baselineY = 148;
  const maxBarHeight = 90;
  const maxPercent = Math.max(
    ...BMI_CATEGORY_DISTRIBUTION.map((item) => item.percent),
  );
  const colCenters = [58, 132, 206, 280];
  const barWidth = 42;
  const barDelayClasses = [
    styles.barDelay1,
    styles.barDelay2,
    styles.barDelay3,
    styles.barDelay4,
  ];
  const gridYs = [58, 88, 118, baselineY];

  return (
    <article className={styles.card} aria-label="Variant 1 BMI Bar Graph">
      <div className={styles.orbit} aria-hidden="true" />
      <div className={styles.cardHeader}>
        <div>
          <p className={styles.eyebrow}>Variant 1</p>
          <h2 className={styles.title}>BMI Bar Graph</h2>
        </div>
        <span className={styles.badge}>Categories</span>
      </div>

      <div className={styles.kpiStrip}>
        <div className={styles.kpiBox}>
          <p className={styles.kpiLabel}>BMI</p>
          <p className={`${styles.kpiValue} ${styles.kpiAccent}`}>
            {metrics.bmi.toFixed(1)}
          </p>
        </div>
        <div className={styles.kpiBox}>
          <p className={styles.kpiLabel}>Category</p>
          <p className={styles.kpiValue}>{metrics.category}</p>
        </div>
        <div className={styles.kpiBox}>
          <p className={styles.kpiLabel}>Score</p>
          <p className={styles.kpiValue}>{metrics.bmiScore}/100</p>
        </div>
      </div>

      <div className={styles.chartFrame}>
        <svg
          className={styles.svg}
          viewBox="0 0 340 196"
          role="img"
          aria-label={`Animated vertical BMI bar chart highlighting ${metrics.category} category at BMI ${metrics.bmi}`}
        >
          <defs>
            <linearGradient
              id="bmi-bar-active"
              x1="0%"
              y1="100%"
              x2="0%"
              y2="0%"
            >
              <stop offset="0%" stopColor="var(--primary)" />
              <stop offset="100%" stopColor="var(--accent)" />
            </linearGradient>
            <linearGradient
              id="bmi-bar-muted"
              x1="0%"
              y1="100%"
              x2="0%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#263d6e" />
              <stop offset="100%" stopColor="#38548c" />
            </linearGradient>
          </defs>

          <rect
            x="4"
            y="4"
            width="332"
            height="188"
            rx="7"
            fill="var(--surface)"
            stroke="var(--line)"
            strokeWidth="0.75"
          />

          {gridYs.map((gy) => (
            <line
              key={gy}
              x1="22"
              y1={gy}
              x2="318"
              y2={gy}
              stroke="var(--line)"
              strokeDasharray={gy === baselineY ? undefined : "3 4"}
              strokeOpacity={gy === baselineY ? 0.9 : 0.45}
              strokeWidth="1"
            />
          ))}

          {BMI_CATEGORY_DISTRIBUTION.map((item, index) => {
            const isCurrent = item.category === metrics.category;
            const barHeight = Math.round(
              (item.percent / maxPercent) * maxBarHeight,
            );
            const cx = colCenters[index];
            const barX = cx - barWidth / 2;
            const barY = baselineY - barHeight;

            return (
              <g key={item.category}>
                {isCurrent ? (
                  <g className={styles.barBadgeFloat}>
                    <rect
                      x={cx - 24}
                      y={barY - 36}
                      width="48"
                      height="16"
                      rx="5"
                      fill="url(#bmi-bar-active)"
                    />
                    <text
                      x={cx}
                      y={barY - 24.5}
                      fill="#ffffff"
                      fontSize="8.5"
                      fontWeight="900"
                      textAnchor="middle"
                    >
                      CURRENT
                    </text>
                  </g>
                ) : null}

                <rect
                  className={`${styles.barRect} ${barDelayClasses[index]}`}
                  x={barX}
                  y={barY}
                  width={barWidth}
                  height={barHeight}
                  rx="6"
                  fill={
                    isCurrent ? "url(#bmi-bar-active)" : "url(#bmi-bar-muted)"
                  }
                  stroke={isCurrent ? "var(--accent)" : item.color}
                  strokeOpacity={isCurrent ? 0.95 : 0.45}
                  strokeWidth={isCurrent ? 1.5 : 1}
                />

                <text
                  className={styles.barLabelFade}
                  x={cx}
                  y={barY - 7}
                  fill={isCurrent ? "var(--foreground)" : "var(--muted)"}
                  fontSize="10"
                  fontWeight={isCurrent ? "900" : "700"}
                  textAnchor="middle"
                >
                  {item.percent}%
                </text>

                <text
                  x={cx}
                  y="165"
                  fill={isCurrent ? "var(--foreground)" : "var(--muted)"}
                  fontSize="9.5"
                  fontWeight={isCurrent ? "900" : "700"}
                  textAnchor="middle"
                >
                  {item.category}
                </text>
                <text
                  x={cx}
                  y="179"
                  fill="var(--muted)"
                  fontSize="8.5"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  {item.range}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className={styles.cardFooter}>
        <span className={styles.highlightPill}>
          ● Active: {metrics.category} ({metrics.bmi.toFixed(1)})
        </span>
        <span>
          {metrics.weightKg.toFixed(1)} kg · {metrics.heightCm} cm
        </span>
      </div>
    </article>
  );
}

function BmiLineChartCard({ metrics }: { metrics: BmiMetrics }) {
  const [startIndex, setStartIndex] = useState(6);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const mediaQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    let intervalId: ReturnType<typeof setInterval> | null = null;

    const startStream = () => {
      if (intervalId !== null) return;
      setIsAnimating(true);
      intervalId = setInterval(() => {
        setStartIndex((prev) => (prev + 1) % BMI_TREND_DATA.length);
      }, LINE_TICK_MS);
    };

    const stopStream = () => {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
      setIsAnimating(false);
    };

    const handlePreferenceChange = () => {
      if (mediaQuery?.matches) {
        stopStream();
      } else {
        startStream();
      }
    };

    handlePreferenceChange();
    mediaQuery?.addEventListener("change", handlePreferenceChange);

    return () => {
      stopStream();
      mediaQuery?.removeEventListener("change", handlePreferenceChange);
    };
  }, []);

  const plotLeft = 40;
  const plotRight = 304;
  const plotTop = 30;
  const plotBottom = 148;
  const minBmi = 22.8;
  const maxBmi = 25.9;
  const stepX = (plotRight - plotLeft) / (LINE_VISIBLE_POINTS - 1);

  const toY = (bmi: number) =>
    plotBottom - ((bmi - minBmi) / (maxBmi - minBmi)) * (plotBottom - plotTop);

  // Include 1 extra incoming point on the right so scrolling left is seamless
  const windowPoints = Array.from(
    { length: LINE_VISIBLE_POINTS + 1 },
    (_, offset) => {
      const dataIndex = (startIndex + offset) % BMI_TREND_DATA.length;
      const pt = BMI_TREND_DATA[dataIndex];
      return {
        ...pt,
        key: `${pt.period}-${dataIndex}`,
        x: plotLeft + offset * stepX,
        y: toY(pt.bmi),
      };
    },
  );

  const linePath = windowPoints
    .map(
      (pt, index) =>
        `${index === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`,
    )
    .join(" ");

  const areaPath = `${linePath} L ${windowPoints[windowPoints.length - 1].x.toFixed(1)} ${plotBottom} L ${windowPoints[0].x.toFixed(1)} ${plotBottom} Z`;

  const scrollTrackStyle = {
    "--line-scroll-step": `-${stepX.toFixed(2)}px`,
    "--line-scroll-duration": `${LINE_TICK_MS}ms`,
  } as CSSProperties;

  const firstVisible = windowPoints[0];
  const latestPoint = windowPoints[LINE_VISIBLE_POINTS - 1];
  const liveClassification = classifyBmi(latestPoint.bmi);
  const delta = latestPoint.bmi - firstVisible.bmi;
  const normalUpperY = toY(24.9);
  const yTicks = [23, 24, 25, 26];

  return (
    <article className={styles.card} aria-label="Variant 2 BMI Line Chart">
      <div className={styles.orbit} aria-hidden="true" />
      <div className={styles.cardHeader}>
        <div>
          <p className={styles.eyebrow}>Variant 2</p>
          <h2 className={styles.title}>BMI Line Chart</h2>
        </div>
        <span className={styles.badge}>Live stream</span>
      </div>

      <div className={styles.kpiStrip}>
        <div className={styles.kpiBox}>
          <p className={styles.kpiLabel}>Current</p>
          <p className={`${styles.kpiValue} ${styles.kpiAccent}`}>
            {latestPoint.bmi.toFixed(1)}
          </p>
        </div>
        <div className={styles.kpiBox}>
          <p className={styles.kpiLabel}>6-Mo Change</p>
          <p className={styles.kpiValue}>
            {delta > 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)}
          </p>
        </div>
        <div className={styles.kpiBox}>
          <p className={styles.kpiLabel}>Status</p>
          <p className={styles.kpiValue}>{liveClassification.category}</p>
        </div>
      </div>

      <div className={styles.chartFrame}>
        <svg
          className={styles.svg}
          viewBox="0 0 340 196"
          role="img"
          aria-label={`Continuously animated BMI trend line chart currently at ${latestPoint.bmi.toFixed(1)} (${liveClassification.category}) from ${firstVisible.period} to ${latestPoint.period}`}
        >
          <defs>
            <linearGradient
              id="bmi-line-stroke"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="var(--primary)" />
              <stop offset="50%" stopColor="#6f7cff" />
              <stop offset="100%" stopColor="var(--accent)" />
            </linearGradient>
            <linearGradient
              id="bmi-line-flow"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#4c91ff" stopOpacity="0" />
              <stop offset="50%" stopColor="#e2e8ff" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#9b6cff" stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id="bmi-line-area"
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.34" />
              <stop
                offset="100%"
                stopColor="var(--accent)"
                stopOpacity="0.02"
              />
            </linearGradient>
            <linearGradient
              id="bmi-line-fade-left"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="var(--surface)" stopOpacity="1" />
              <stop offset="100%" stopColor="var(--surface)" stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id="bmi-line-fade-right"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="var(--surface)" stopOpacity="0" />
              <stop offset="100%" stopColor="var(--surface)" stopOpacity="1" />
            </linearGradient>
            <clipPath id="bmi-line-scroll-clip">
              <rect
                x={plotLeft - 4}
                y={plotTop - 16}
                width={plotRight - plotLeft + 14}
                height="168"
              />
            </clipPath>
          </defs>

          <rect
            x="4"
            y="4"
            width="332"
            height="188"
            rx="7"
            fill="var(--surface)"
            stroke="var(--line)"
            strokeWidth="0.75"
          />

          {/* Normal zone shaded band */}
          <rect
            x={plotLeft}
            y={normalUpperY}
            width={plotRight - plotLeft}
            height={plotBottom - normalUpperY}
            fill="var(--success)"
            fillOpacity="0.07"
          />
          <text
            x={plotLeft + 6}
            y={plotBottom - 8}
            fill="var(--success)"
            fontSize="8"
            fontWeight="800"
          >
            Normal zone (≤ 24.9)
          </text>

          {/* Horizontal gridlines + Y ticks */}
          {yTicks.map((tick) => {
            const ty = toY(tick);
            return (
              <g key={tick}>
                <line
                  x1={plotLeft}
                  y1={ty}
                  x2={plotRight}
                  y2={ty}
                  stroke="var(--line)"
                  strokeDasharray="3 4"
                  strokeOpacity="0.55"
                  strokeWidth="1"
                />
                <text
                  x={plotLeft - 8}
                  y={ty + 3}
                  fill="var(--muted)"
                  fontSize="9"
                  fontWeight="700"
                  textAnchor="end"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Baseline */}
          <line
            x1={plotLeft}
            y1={plotBottom}
            x2={plotRight}
            y2={plotBottom}
            stroke="var(--line)"
            strokeWidth="1"
          />

          {/* Continuously scrolling line, area, points, and period labels */}
          <g clipPath="url(#bmi-line-scroll-clip)">
            <g
              key={startIndex}
              className={isAnimating ? styles.lineScrollTrack : undefined}
              style={scrollTrackStyle}
            >
              {/* Shaded area under curve */}
              <path d={areaPath} fill="url(#bmi-line-area)" />

              {/* Base gradient trend line */}
              <path
                d={linePath}
                fill="none"
                stroke="url(#bmi-line-stroke)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Continuous flowing luminous pulse along the line */}
              <path
                className={styles.lineFlowGlow}
                d={linePath}
                fill="none"
                stroke="url(#bmi-line-flow)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="58 260"
              />

              {/* Moving data points */}
              {windowPoints.map((pt, index) => {
                const isLatest = index === LINE_VISIBLE_POINTS - 1;
                const isIncoming = index === LINE_VISIBLE_POINTS;
                return (
                  <g key={pt.key}>
                    {/* Subtle ambient glow ring on every point */}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isLatest || isIncoming ? 10 : 7}
                      fill={
                        isLatest || isIncoming
                          ? "var(--accent)"
                          : "var(--primary)"
                      }
                      fillOpacity={isLatest || isIncoming ? 0.24 : 0.14}
                      className={
                        isLatest || isIncoming ? styles.lineBeacon : undefined
                      }
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isLatest || isIncoming ? 5 : 3.5}
                      fill={
                        isLatest || isIncoming ? "#ffffff" : "var(--primary)"
                      }
                      stroke={
                        isLatest || isIncoming
                          ? "var(--accent)"
                          : "var(--surface)"
                      }
                      strokeWidth={isLatest || isIncoming ? 2.5 : 1.5}
                    />
                    <text
                      x={pt.x}
                      y="170"
                      fill={isLatest ? "var(--foreground)" : "var(--muted)"}
                      fontSize="9.5"
                      fontWeight={isLatest ? "900" : "700"}
                      textAnchor="middle"
                    >
                      {pt.period}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Soft edge fades so entering/exiting points dissolve smoothly */}
            <rect
              x={plotLeft - 4}
              y={plotTop - 16}
              width="16"
              height="168"
              fill="url(#bmi-line-fade-left)"
            />
            <rect
              x={plotRight - 4}
              y={plotTop - 16}
              width="14"
              height="168"
              fill="url(#bmi-line-fade-right)"
            />
          </g>

          {/* Anchored live readout badge synchronized with latest point */}
          <g className={styles.lineTooltip}>
            <rect
              x="216"
              y="12"
              width="102"
              height="22"
              rx="6"
              fill="url(#bmi-line-stroke)"
            />
            <circle
              className={styles.lineLiveDot}
              cx="228"
              cy="23"
              r="3"
              fill="#58d8b4"
            />
            <text
              x="272"
              y="26.5"
              fill="#ffffff"
              fontSize="9"
              fontWeight="900"
              textAnchor="middle"
            >
              {latestPoint.bmi.toFixed(1)} · {liveClassification.category}
            </text>
          </g>
        </svg>
      </div>

      <div className={styles.cardFooter}>
        <span
          className={styles.highlightPill}
          style={{ color: liveClassification.categoryColor }}
        >
          ● Live: {latestPoint.period} ({latestPoint.bmi.toFixed(1)})
        </span>
        <span>Patient {metrics.patientId}</span>
      </div>
    </article>
  );
}

function BmiDonutChartCard({ metrics }: { metrics: BmiMetrics }) {
  const cx = 96;
  const cy = 98;
  const radius = 58;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * radius;
  const segmentGap = 3.5;

  const segments = BMI_CATEGORY_DISTRIBUTION.reduce<
    Array<
      BmiCategoryStat & {
        arcLength: number;
        rotationDeg: number;
        targetOffset: number;
      }
    >
  >((acc, item) => {
    const previousPercent = acc.reduce((sum, s) => sum + s.percent, 0);
    const rawLen = (item.percent / 100) * circumference;
    const arcLength = Math.max(0, rawLen - segmentGap);
    const rotationDeg = -90 + (previousPercent / 100) * 360;
    const targetOffset = circumference - arcLength;
    acc.push({ ...item, arcLength, rotationDeg, targetOffset });
    return acc;
  }, []);

  return (
    <article className={styles.card} aria-label="Variant 3 BMI Donut Chart">
      <div className={styles.orbit} aria-hidden="true" />
      <div className={styles.cardHeader}>
        <div>
          <p className={styles.eyebrow}>Variant 3</p>
          <h2 className={styles.title}>BMI Donut Chart</h2>
        </div>
        <span className={styles.badge}>Distribution</span>
      </div>

      <div className={styles.kpiStrip}>
        <div className={styles.kpiBox}>
          <p className={styles.kpiLabel}>Normal Share</p>
          <p className={`${styles.kpiValue} ${styles.kpiAccent}`}>48%</p>
        </div>
        <div className={styles.kpiBox}>
          <p className={styles.kpiLabel}>Patient BMI</p>
          <p className={styles.kpiValue}>{metrics.bmi.toFixed(1)}</p>
        </div>
        <div className={styles.kpiBox}>
          <p className={styles.kpiLabel}>Segments</p>
          <p className={styles.kpiValue}>4 ranges</p>
        </div>
      </div>

      <div className={styles.chartFrame}>
        <svg
          className={styles.svg}
          viewBox="0 0 340 196"
          role="img"
          aria-label="Animated BMI category distribution donut chart: Underweight 12%, Normal 48%, Overweight 26%, Obesity 14%"
        >
          <rect
            x="4"
            y="4"
            width="332"
            height="188"
            rx="7"
            fill="var(--surface)"
            stroke="var(--line)"
            strokeWidth="0.75"
          />

          {/* Subtle rotating outer orbit */}
          <circle
            className={styles.donutOrbit}
            cx={cx}
            cy={cy}
            r="75"
            fill="none"
            stroke="var(--primary)"
            strokeOpacity="0.25"
            strokeWidth="1.2"
            strokeDasharray="3 7"
          />

          {/* Background track ring */}
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke="var(--surface-strong)"
            strokeWidth={strokeWidth}
          />

          {/* Animated donut segments */}
          {segments.map((seg, index) => {
            const segmentStyle = {
              "--donut-circumference": `${circumference}px`,
              "--donut-target-offset": `${seg.targetOffset}px`,
              animationDelay: `${index * 150}ms`,
            } as CSSProperties;

            return (
              <circle
                key={seg.category}
                className={styles.donutSegment}
                style={segmentStyle}
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={seg.targetOffset}
                transform={`rotate(${seg.rotationDeg} ${cx} ${cy})`}
              />
            );
          })}

          {/* Center cutout readout */}
          <g className={styles.donutCenter}>
            <text
              x={cx}
              y={cy - 14}
              fill="var(--muted)"
              fontSize="8.5"
              fontWeight="800"
              letterSpacing="0.06em"
              textAnchor="middle"
            >
              BMI INDEX
            </text>
            <text
              x={cx}
              y={cy + 10}
              fill="var(--foreground)"
              fontSize="22"
              fontWeight="900"
              textAnchor="middle"
            >
              {metrics.bmi.toFixed(1)}
            </text>
            <text
              x={cx}
              y={cy + 25}
              fill={metrics.categoryColor}
              fontSize="9.5"
              fontWeight="800"
              textAnchor="middle"
            >
              {metrics.category}
            </text>
          </g>

          {/* Right-side legend */}
          {BMI_CATEGORY_DISTRIBUTION.map((item, index) => {
            const rowY = 30 + index * 36;
            const isCurrent = item.category === metrics.category;

            return (
              <g key={item.category}>
                <rect
                  x="188"
                  y={rowY}
                  width="136"
                  height="28"
                  rx="6"
                  fill="var(--surface-strong)"
                  stroke={isCurrent ? item.color : "var(--line)"}
                  strokeOpacity={isCurrent ? 0.75 : 0.85}
                  strokeWidth={isCurrent ? 1.25 : 0.75}
                />
                <circle cx="201" cy={rowY + 14} r="4.5" fill={item.color} />
                <text
                  x="212"
                  y={rowY + 12}
                  fill="var(--foreground)"
                  fontSize="9.5"
                  fontWeight={isCurrent ? "900" : "800"}
                >
                  {item.category}
                </text>
                <text
                  x="212"
                  y={rowY + 22}
                  fill="var(--muted)"
                  fontSize="7.5"
                  fontWeight="700"
                >
                  {item.range}
                </text>
                <text
                  x="315"
                  y={rowY + 17.5}
                  fill={isCurrent ? item.color : "var(--foreground)"}
                  fontSize="10.5"
                  fontWeight="900"
                  textAnchor="end"
                >
                  {item.percent}%
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className={styles.cardFooter}>
        <span className={styles.highlightPill}>● Sample cohort: 100%</span>
        <span>4 WHO ranges</span>
      </div>
    </article>
  );
}

export function BmiAnalyticsDashboard({
  patient = STATIC_PATIENT_BMI,
}: {
  patient?: PatientBmiInput;
}) {
  const metrics = calculateBmiMetrics(patient);

  return (
    <section
      className={styles.section}
      aria-label="BMI Analytics Dashboard Cards"
    >
      <div className={styles.grid}>
        <BmiBarChartCard metrics={metrics} />
        <BmiLineChartCard metrics={metrics} />
        <BmiDonutChartCard metrics={metrics} />
      </div>
    </section>
  );
}

export default BmiAnalyticsDashboard;
