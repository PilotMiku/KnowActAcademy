// Key by chapter ID so the same symbol follows a chapter into recent activity.
const paths = {
  'xigai-0': 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14M6 9l2 .3M16 9.3l2-.3', // 导论
  'xigai-1': 'M5 22V3m0 1c6-5 9 4 15 0v11c-6 4-9-5-15 0', // 旗帜
  'xigai-2': 'M2 20h20M4 17v-6h5v6m0-6V7h5v10m0-10V3h6v14', // 现代化
  'xigai-3': 'M12 2l2.9 6.1 6.7.9-4.9 4.8 1.2 6.8-5.9-3.2-5.9 3.2 1.2-6.8L2.4 9l6.7-.9Z', // 领导
  'xigai-4': 'M15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM6 20v-1a6 6 0 0 1 12 0v1M5 6a3 3 0 0 0 0 6m14-6a3 3 0 0 1 0 6M2 19q0-3 3-4m17 4q0-3-3-4', // 人民
  'xigai-5': 'M4 10a8.3 8.3 0 0 1 15-3l1 2m0-5v5h-5M20 14a8.3 8.3 0 0 1-15 3l-1-2m0 5v-5h5', // 改革
  'xigai-6': 'M3 17l6-6 4 4 8-9m-7 0h7v7M3 21h18', // 发展
  'xigai-7': 'M1.5 9 12 4l10.5 5L12 14ZM6 11.2v5.6q6 4.4 12 0v-5.6M22 9v7', // 教育
  'xigai-8': 'M6 10H4l-2 5v6h20v-6l-2-5h-2M2 15h20M7 12V3h10v9M10 7.5l1.5 1.6L14.5 6', // 民主
  'xigai-9': 'M12 3v17m-5 1h10M3 7l9-2 9 2M5 7l-3 8h6L5 7Zm14 0-3 8h6l-3-8ZM2 15q3 4 6 0m8 0q3 4 6 0', // 法治
  'xigai-10': 'M2 9q6-1 10-6 4 5 10 6l-2 2H4ZM6 11v7m4-7v7m4-7v7m4-7v7M4 18h16M2 21h20', // 文化
  'xigai-11': 'M2 11l10-8 10 8M5 9v11h14V9m-7 8-3-3a2 2 0 0 1 3-2.6 2 2 0 0 1 3 2.6Z', // 民生
  'xigai-12': 'M5 18C1 10 7 6 13 6q5 0 7-3c2 14-4 20-15 15Zm-2 3 12-11', // 生态
  'xigai-13': 'M12 2q4 3 8 3v6q0 7-8 11-8-4-8-11V5q4 0 8-3Zm-4 10 3 3 5-6', // 安全
  'xigai-14': 'M3 20V5h4v4h3V5h4v4h3V5h4v15H3Zm6 0v-4a3 3 0 0 1 6 0v4', // 国防
  'xigai-15': 'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2m3 4a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2', // 统一
  'xigai-16': 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM3 12h18M12 3q-8 9 0 18 8-9 0-18Z', // 外交
  'xigai-17': 'M8 5H5v16h14V5h-3M8 3h8v4H8ZM8 14l3 3 5-6', // 纪律
};

export function xigaiIcon(id, size = 22) {
  const path = paths[id] || paths['xigai-0'];
  return `<svg class="xigai-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
}
