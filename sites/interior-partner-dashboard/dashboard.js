const partners = [
  {
    name: "스튜디오 온유",
    region: "서울",
    stage: "계약 협의",
    purchase: 184000000,
    probability: 86,
    action: "최종 시공 일정 확정",
    period: "thisMonth",
  },
  {
    name: "라움디자인",
    region: "경기",
    stage: "견적 승인",
    purchase: 142000000,
    probability: 74,
    action: "자재 단가 재확인",
    period: "next30",
  },
  {
    name: "홈리에종 부산",
    region: "부산",
    stage: "제안 검토",
    purchase: 98000000,
    probability: 58,
    action: "레퍼런스 패키지 발송",
    period: "thisMonth",
  },
  {
    name: "모던하우징",
    region: "서울",
    stage: "견적 작성",
    purchase: 76000000,
    probability: 43,
    action: "예산 범위 확인 콜",
    period: "next30",
  },
  {
    name: "공간앤결",
    region: "대구",
    stage: "계약 협의",
    purchase: 121000000,
    probability: 79,
    action: "결제 조건 승인 요청",
    period: "thisMonth",
  },
  {
    name: "아틀리에 숨",
    region: "경기",
    stage: "제안 검토",
    purchase: 69000000,
    probability: 51,
    action: "3D 시안 보강",
    period: "next30",
  },
  {
    name: "디자인 포레",
    region: "서울",
    stage: "사후 구매",
    purchase: 45000000,
    probability: 32,
    action: "업셀 상품 제안",
    period: "all",
  },
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
    maximumFractionDigits: 0,
    notation: "compact",
  }).format(value);

const getProbabilityClass = (probability) => {
  if (probability >= 70) return "high";
  if (probability >= 45) return "mid";
  return "low";
};

const getFilteredPartners = () => {
  const period = document.querySelector("#periodFilter").value;
  const region = document.querySelector("#regionFilter").value;

  return partners.filter((partner) => {
    const periodMatch = period === "all" || partner.period === period;
    const regionMatch = region === "all" || partner.region === region;
    return periodMatch && regionMatch;
  });
};

const renderMetrics = (data) => {
  const totalPurchase = data.reduce((sum, partner) => sum + partner.purchase, 0);
  const avgProbability = data.length
    ? Math.round(data.reduce((sum, partner) => sum + partner.probability, 0) / data.length)
    : 0;
  const weightedRevenue = data
    .filter((partner) => partner.probability >= 70)
    .reduce((sum, partner) => sum + partner.purchase * (partner.probability / 100), 0);

  document.querySelector("#totalPurchase").textContent = formatCurrency(totalPurchase);
  document.querySelector("#avgProbability").textContent = `${avgProbability}%`;
  document.querySelector("#activePartners").textContent = `${data.length}개`;
  document.querySelector("#weightedRevenue").textContent = formatCurrency(weightedRevenue);
  document.querySelector("#purchaseTrend").textContent = data.length ? "전월 대비 +18.4%" : "필터 결과 없음";
};

const renderPipeline = (data) => {
  const chart = document.querySelector("#pipelineChart");
  const stageTotals = data.reduce((acc, partner) => {
    acc[partner.stage] = (acc[partner.stage] || 0) + partner.purchase;
    return acc;
  }, {});
  const max = Math.max(...Object.values(stageTotals), 1);

  chart.innerHTML = Object.entries(stageTotals)
    .sort(([, a], [, b]) => b - a)
    .map(
      ([stage, value]) => `
        <div class="bar-row">
          <span class="bar-label">${stage}</span>
          <span class="bar-track"><span class="bar-fill" style="--bar-width: ${(value / max) * 100}%"></span></span>
          <span class="bar-value">${formatCurrency(value)}</span>
        </div>
      `,
    )
    .join("") || `<p class="empty-state">선택한 조건에 해당하는 구매 현황이 없습니다.</p>`;
};

const renderProbability = (data) => {
  const groups = [
    { label: "높음 70%+", color: "#12b886", count: data.filter((partner) => partner.probability >= 70).length },
    {
      label: "중간 45~69%",
      color: "#ffb020",
      count: data.filter((partner) => partner.probability >= 45 && partner.probability < 70).length,
    },
    { label: "낮음 45% 미만", color: "#f65f6d", count: data.filter((partner) => partner.probability < 45).length },
  ];
  const total = Math.max(data.length, 1);
  let cursor = 0;
  const gradient = groups
    .map((group) => {
      const start = cursor;
      cursor += (group.count / total) * 100;
      return `${group.color} ${start}% ${cursor}%`;
    })
    .join(", ");

  const donut = document.querySelector("#probabilityDonut");
  donut.style.background = `conic-gradient(${gradient || "#dce4ef 0 100%"})`;
  donut.dataset.label = `${data.length}건\n분석`;

  document.querySelector("#probabilityLegend").innerHTML = groups
    .map(
      (group) => `
        <li style="--legend-color: ${group.color}">
          <span>${group.label}</span>
          <strong>${group.count}건</strong>
        </li>
      `,
    )
    .join("");
};

const renderTable = (data) => {
  document.querySelector("#partnerRows").innerHTML = data
    .map(
      (partner) => `
        <tr>
          <td class="partner-name">${partner.name}</td>
          <td>${partner.region}</td>
          <td><span class="stage-pill">${partner.stage}</span></td>
          <td>${formatCurrency(partner.purchase)}</td>
          <td><span class="probability-pill ${getProbabilityClass(partner.probability)}">${partner.probability}%</span></td>
          <td>${partner.action}</td>
        </tr>
      `,
    )
    .join("") || `<tr><td colspan="6">선택한 조건에 해당하는 파트너가 없습니다.</td></tr>`;
};

const renderInsights = (data) => {
  const topDeals = [...data].sort((a, b) => b.purchase * b.probability - a.purchase * a.probability).slice(0, 3);
  document.querySelector("#insightList").innerHTML = topDeals
    .map(
      (partner, index) => `
        <li>
          <strong>${index + 1}. ${partner.name} · ${partner.probability}%</strong>
          <span>${formatCurrency(partner.purchase)} 규모의 ${partner.stage} 건입니다. 다음 액션: ${partner.action}</span>
        </li>
      `,
    )
    .join("") || `<li><strong>필터 결과 없음</strong><span>기간 또는 지역 필터를 조정해 주세요.</span></li>`;
};

const renderDashboard = (sortByProbability = false) => {
  const data = getFilteredPartners();
  const sortedData = sortByProbability ? [...data].sort((a, b) => b.probability - a.probability) : data;
  renderMetrics(data);
  renderPipeline(data);
  renderProbability(data);
  renderTable(sortedData);
  renderInsights(data);
};

document.querySelector("#periodFilter").addEventListener("change", () => renderDashboard());
document.querySelector("#regionFilter").addEventListener("change", () => renderDashboard());
document.querySelector("#sortProbability").addEventListener("click", () => renderDashboard(true));

renderDashboard();
