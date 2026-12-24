/* Reddit 外送司機板（r/UberEatsDrivers）海外討論摘要：讀取 data/reddit_feed.json（由 GitHub Actions 每 12 小時更新）。 */
(function (root) {
  'use strict';
  const C = (root.DSCComponents = root.DSCComponents || {});
  const TAGS = ['全部', '演算法/接單', '收入/保底', 'App異常', '經驗/避雷', '趨勢'];
  const TAG_STYLES = {
    '演算法/接單': 'bg-blue-50 text-blue-800 border-blue-200',
    '收入/保底': 'bg-jade-0 text-jade-700 border-jade-500/30',
    'App異常': 'bg-red-50 text-red-700 border-red-200',
    '經驗/避雷': 'bg-ochre-0 text-amber-800 border-ochre-700/30',
    '趨勢': 'bg-ink-100 text-ink-800 border-ink-200',
  };
  C['tab-reddit'] = {
    name: 'TabReddit',
    setup() {
      const { ref, computed, watch, onMounted, inject } = root.Vue;
      const dsc = inject('dsc');
      const items = ref([]);
      const updatedAt = ref('');
      const selectedTag = ref('全部');
      const status = ref('loading'); // loading | ok | error
      let busy = false;
      const load = async () => {
        if (busy) return;
        busy = true;
        status.value = 'loading';
        try {
          const res = await fetch('data/reddit_feed.json', { cache: 'no-cache' });
          if (!res.ok) throw new Error(res.status);
          const data = await res.json();
          items.value = Array.isArray(data.items) ? data.items : [];
          updatedAt.value = data.updatedAt ? data.updatedAt.slice(0, 16).replace('T', ' ') : '';
          status.value = items.value.length ? 'ok' : 'error';
        } catch (e) {
          status.value = 'error';
        } finally {
          busy = false;
        }
      };
      onMounted(load);
      watch(dsc.activeTab, (tab) => {
        if (tab === 'reddit' && items.value.length === 0) load();
      });
      const filteredItems = computed(() => (
        selectedTag.value === '全部'
          ? items.value
          : items.value.filter((it) => it.tag === selectedTag.value)
      ));
      const tagClass = (tag) => TAG_STYLES[tag] || TAG_STYLES['趨勢'];
      return {
        activeTab: dsc.activeTab,
        tags: TAGS,
        selectedTag,
        items,
        filteredItems,
        updatedAt,
        status,
        load,
        tagClass,
      };
    },
    template: `
<section v-show="activeTab === 'reddit'" class="space-y-4">
  <div class="bg-white/80 ring-1 ring-ink-200/60 shadow-sm rounded-2xl px-4 py-3 sm:px-5 sm:py-4">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-2.5 border-b border-ink-200/60">
      <div class="flex items-center gap-2">
        <span class="w-7 h-7 rounded-lg bg-ochre-0 text-amber-800 flex items-center justify-center shrink-0 border border-ochre-700/20 font-mono text-xs font-bold">r/</span>
        <div>
          <h2 class="font-display font-bold text-ink-950 text-sm sm:text-base leading-tight">海外司機討論 · r/UberEatsDrivers</h2>
          <p class="text-[10px] text-ink-600 leading-normal">每 12 小時自動抓取（台灣時間 06:00 / 18:00）· Gemini 3.5 Flash Lite 繁中摘要</p>
        </div>
      </div>
      <div v-if="updatedAt" class="flex items-center gap-1.5 self-start sm:self-auto pl-9 sm:pl-0">
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ink-100 text-ink-700 text-[10px] font-mono shrink-0 whitespace-nowrap border border-ink-200">
          <ico name="clock" class="w-3 h-3 text-ink-500"/> {{ updatedAt }}
        </span>
      </div>
    </div>

    <!-- 主題分類篩選標籤 -->
    <div class="flex flex-wrap gap-1.5 mb-3">
      <button v-for="t in tags" :key="t" type="button" @click="selectedTag = t"
        :class="selectedTag === t ? 'bg-ink-900 text-ink-0 border-ink-900 font-semibold' : 'bg-ink-0 text-ink-700 border-ink-200 hover:bg-ink-100'"
        class="text-[11px] px-2.5 py-1 rounded-full border transition">
        {{ t }}
      </button>
    </div>

    <p v-if="status === 'loading'" class="text-[11px] text-ink-700 py-4">載入海外討論中…</p>
    <div v-else-if="status === 'error'" class="flex items-center justify-between gap-2 text-[11px] text-ink-700 py-3">
      <span>海外討論暫時無法取得（離線或來源異常），請稍後再試。</span>
      <button type="button" @click="load" class="seg-btn">重試</button>
    </div>
    <p v-else-if="filteredItems.length === 0" class="text-[11px] text-ink-600 py-4 text-center">此分類目前沒有最新討論。</p>
    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-3">
      <article v-for="(item, idx) in filteredItems" :key="idx"
        class="flex flex-col justify-between gap-2 p-3 rounded-xl bg-ink-50/70 border border-ink-200/80 hover:border-ink-300 transition">
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] px-1.5 py-0.5 rounded border font-medium shrink-0" :class="tagClass(item.tag)">{{ item.tag }}</span>
            <span v-if="item.score > 0 || item.comments > 0" class="text-[10px] font-mono text-ink-600">
              ▲ {{ item.score }} · 💬 {{ item.comments }}
            </span>
            <span v-else-if="item.date" class="text-[10px] font-mono text-ink-500">{{ item.date }}</span>
          </div>
          <h3 class="text-xs sm:text-sm font-bold text-ink-950 leading-snug">{{ item.title }}</h3>
          <p class="text-[11px] text-ink-700 leading-relaxed">{{ item.summary }}</p>
          <p v-if="item.origTitle" class="text-[10px] text-ink-500 italic truncate" :title="item.origTitle">{{ item.origTitle }}</p>
        </div>
        <div class="pt-1 flex items-center justify-between text-[11px]">
          <span v-if="item.date" class="text-[10px] text-ink-500 font-mono">{{ item.date }}</span>
          <a :href="item.url" target="_blank" rel="noopener noreferrer" class="ml-auto inline-flex items-center gap-1 text-mist-400 hover:underline font-medium">
            查看原文<ico name="external-link"/>
          </a>
        </div>
      </article>
    </div>

    <p class="mt-4 pt-2.5 border-t border-ink-200/60 text-[10px] text-ink-500 leading-relaxed">
      ※ 本頁內容由 AI（Gemini 3.5 Flash Lite）自動翻譯摘要自 Reddit 公開討論區，僅供司機交流參考。北美市場包含小費文化與部分地區 Prop 22 法規，與台灣外送專法計費方式不同，請依在地規則判斷。
    </p>
  </div>
</section>
`
  };
})(window);
