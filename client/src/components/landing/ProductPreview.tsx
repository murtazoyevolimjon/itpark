import React from 'react';
import { CalendarCheck, Check, Clock, Home, Layers, Wallet, X } from 'lucide-react';
import type { LANDING_TEXT } from './landingText';
import styles from './ProductPreview.module.css';

type PreviewText = (typeof LANDING_TEXT)['uz']['preview'];

const MENU_ICONS = [Home, Layers, CalendarCheck, Wallet];
const WEEK = [88, 91, 86, 94, 90, 92];
const LESSONS = [
  { time: '09:00', group: 'IELTS 7.0', came: 18, all: 20 },
  { time: '14:00', group: 'Frontend 12', came: 15, all: 16 },
  { time: '16:30', group: 'SMM 04', came: 13, all: 14 },
];
const STUDENTS = [
  { name: 'Aziza K.', status: 'came' },
  { name: 'Bekzod T.', status: 'came' },
  { name: 'Dilnoza R.', status: 'late' },
  { name: 'Jasur M.', status: 'came' },
  { name: 'Kamola S.', status: 'missed' },
  { name: 'Sardor N.', status: 'came' },
] as const;
const STATUS_ICON = { came: Check, late: Clock, missed: X };

// Chart is 500 x 120; the scale runs from 80% to 100%
const POINTS = WEEK.map((v, i) => [i * 92 + 20, 120 - (v - 80) * 6]);
const LINE = POINTS.map(([x, y]) => `${x},${y}`).join(' ');

/** Decorative picture of the system: a dashboard and a teacher's phone. Sample numbers only. */
export const ProductPreview: React.FC<{ text: PreviewText }> = ({ text }) => (
  <div className={styles.stage} aria-hidden="true">
    <div className={styles.window}>
      <aside className={styles.side}>
        <b>EDU CRM</b>
        {text.menu.map((m, i) => {
          const Icon = MENU_ICONS[i];
          return <span key={m}><Icon size={16} />{m}</span>;
        })}
      </aside>
      <div className={styles.main}>
        <div className={styles.stats}>
          <div><small>{text.students}</small><b>1 248</b></div>
          <div><small>{text.revenue}</small><b>{text.revenueValue}</b></div>
          <div className={styles.debt}><small>{text.debtors}</small><b>37</b></div>
        </div>
        <div className={styles.chart}>
          <p><span>{text.chart}</span><b>92%</b></p>
          <svg viewBox="0 0 500 150">
            <defs>
              <linearGradient id="previewArea" x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#1f5eff" stopOpacity="0.24" />
                <stop offset="1" stopColor="#1f5eff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0 30H500M0 75H500M0 120H500" stroke="#e4eaf4" />
            <polygon points={`20,120 ${LINE} 480,120`} fill="url(#previewArea)" />
            <polyline points={LINE} fill="none" stroke="#1f5eff" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={POINTS[5][0]} cy={POINTS[5][1]} r="6" fill="#1f5eff" stroke="#fff" strokeWidth="3" />
            {text.days.map((d, i) => (
              <text key={d} x={POINTS[i][0]} y="143" textAnchor="middle" fontSize="13" fill="#53637d">{d}</text>
            ))}
          </svg>
        </div>
        <div className={styles.lessons}>
          <p>{text.lessons}</p>
          {LESSONS.map((l) => (
            <div key={l.time}><b>{l.time}</b><span>{l.group}</span><em>{l.came}/{l.all}</em></div>
          ))}
        </div>
      </div>
    </div>

    <div className={styles.phone}>
      <div className={styles.screen}>
        <p><b>Frontend 12</b><small>{text.menu[2]}, 14:00</small></p>
        {STUDENTS.map((s) => {
          const Icon = STATUS_ICON[s.status];
          return (
            <div key={s.name}>
              <span>{s.name}</span>
              <i className={styles[s.status]}><Icon size={14} strokeWidth={3} /></i>
            </div>
          );
        })}
      </div>
    </div>
  </div>
);
