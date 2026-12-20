// 《铁与麦 / Iron & Wheat》 Bilingual Dictionary & Structured Lore Data
// Grounded strictly in research_blueprint.md, asset_manifest.json, and beauty_manifest.json.

export const TRANSLATIONS = {
  zh: {
    meta: {
      lang: 'zh-CN',
      title: '铁与麦 Iron & Wheat — 历史策略 × 45° 即时战术独立游戏',
      description: '方寸河谷定策，双桥铁骑决胜。1591 航海古舆图 4X 战略沙盘与 45° 三维即时战场无缝贯通的历史策略独立游戏。'
    },
    a11y: {
      skipToMain: '跳至正文',
      navLabel: '主导航',
      mobileMenuOpen: '展开导航菜单',
      mobileMenuClose: '关闭导航菜单',
      audioToggle: '播放或暂停游戏交响原声',
      audioSwitch: '切换试听曲目',
      langSwitch: '切换界面语言',
      splitSlider: '拖动对比古舆战略层与 45° 即时战场层',
      closeModal: '关闭窗口',
      prevImage: '上一张',
      nextImage: '下一张'
    },
    nav: {
      brandZh: '铁与麦',
      brandEn: 'IRON & WHEAT',
      dualLayer: '双层玩法',
      arsenal: '兵模城建',
      civilizations: '四大文明',
      gallery: '实机画廊',
      audioOff: '原声 · 静默',
      audioDawn: '晨曦',
      audioTheme: '荣誉所系',
      switchTrackHint: '换曲'
    },
    hero: {
      eyebrow: '历史策略 × 45° 即时战术',
      titleZh: '铁与麦',
      titleEn: 'IRON & WHEAT',
      slogan: '方寸河谷定策，双桥铁骑决胜',
      ctaTrailer: '观看 40 秒实机预告',
      ctaExplore: '探索双层沙盘',
      scrollCue: '下卷阅图'
    },
    dualLayer: {
      roman: 'Ⅰ',
      eyebrow: 'DUAL-LAYER ARCHITECTURE',
      title: '一幅舆图，两重尺度',
      lead: '在 1591 羊皮纸河谷运筹城邦与军路，烽烟起时亲临 45° 双桥战场指挥每名兵卒。',
      labelLeft: '古舆战略层 · 1591 PORTOLAN',
      labelRight: '45° 即时战场 · LIVE TACTICS',
      presetStrategy: 'Ⅰ · 古舆战略 85%',
      presetSplit: '双层对剖 50%',
      presetBattle: 'Ⅱ · 45° 战局 15%',
      hudToggleBeauty: '实机界面对照',
      hudToggleLive: '返回纯享渲染',
      hudHintBeauty: '当前：Godot 4.7.2 无 HUD 纯享 3D 实机渲染',
      hudHintLive: '当前：完整游戏实机界面截图（古舆 HUD × 三区战术指挥栏）',
      steps: [
        {
          num: '01',
          title: '古舆揭雾与区域拼图',
          desc: '三层战争迷雾、邻接加成城区与三充能建造者，决定每回合粮铁与科技脉络。'
        },
        {
          num: '02',
          title: '战前简报亲临渡口',
          desc: '两军交锋瞬间无缝切入 45° 双桥地形，或一键交由 Rust 20Hz 核心确定性速算。'
        },
        {
          num: '03',
          title: '老兵星章确定性回写',
          desc: '战场损兵、击破士气与晋升的老兵星章原样归还战略层，每场胜负皆载史册。'
        }
      ]
    },
    tactics: {
      roman: 'Ⅱ',
      eyebrow: 'COMMANDER’S WAR TABLE',
      title: '阵型与克制 · 匈牙利无交叉变阵',
      lead: '实时验算《铁与麦》确定性战术法则——切换阵型，迎击胸甲骑兵冲锋或长弓箭雨齐射。',
      badge: 'INTERACTIVE SIMULATION · PURE CANVAS',
      formationsLabel: '选择阵型',
      actionsLabel: '战术推演',
      formations: [
        { id: 'line', key: 'Z', label: '横阵', sub: 'Line' },
        { id: 'square', key: 'X', label: '空心方阵', sub: 'Square' },
        { id: 'loose', key: 'C', label: '散阵', sub: 'Loose' },
        { id: 'wedge', key: 'V', label: '楔形冲锋', sub: 'Wedge' }
      ],
      actions: {
        cavalry: '模拟骑兵冲锋',
        volley: '模拟箭雨齐射',
        reset: '重整队列'
      },
      outcomes: {
        idle: '点选 [Z/X/C/V] 体验匈牙利算法无交叉变阵，并触发骑兵冲锋或箭雨齐射检验克制法则。',
        reset: '队列已归位重整——点击阵型键或战术测试立即推演。',
        form_line: '【横阵 · Line】 宽正面盾枪火网，步兵对线与接敌输出均衡，但侧翼与背部畏惧骑兵迂回。',
        form_square: '【空心方阵 · Square】 360° 长矛外刺架枪迎敌，对骑兵触发 2.8× 反冲锋绝杀，但密集队列极惧炮火与箭雨。',
        form_loose: '【散阵 · Loose】 拉开单兵间距大幅削减箭雨齐射与炮弹溅射杀伤，却易被骑兵楔阵直接凿穿。',
        form_wedge: '【楔形冲锋 · Wedge】 锋矢集中动能突破散阵与薄弱战线，配合五步态加速触发 2.2× 冲锋击退。',
        cav_vs_square: '反冲锋成立！空心方阵长矛墙触发 BraceCounter 2.8×，胸甲骑兵在锋尖前失速折戟。',
        cav_vs_line: '战线承压！骑兵以动能冲击切入横阵正面，前排盾矛勉力稳住阵脚但伤亡攀升。',
        cav_vs_loose: '阵线贯通！散阵间距无力互援，胸甲骑兵 2.2× 动能冲锋长驱直入并击退溃兵。',
        cav_vs_wedge: '铁骑对冲！双方锋矢高速碰撞，胜负取决于接敌刹那的速度动量与老兵星章。',
        volley_vs_loose: '齐射卸力！散阵扩大间距并借林缘掩护，显著分摊抛物线箭雨的落点密度。',
        volley_vs_tight: '密集受创！紧缩阵型暴露在抛物线箭雨覆盖区内，持续承受高密度远程倾泻。'
      }
    },
    arsenal: {
      roman: 'Ⅲ',
      eyebrow: '3D SCULPTED ARSENAL & CITADEL DIORAMA',
      title: '纯码雕塑兵模与微缩中世纪城邦',
      lead: '九大跨时代兵种通过 MultiMesh 同屏列阵；中世纪城堡、城区与三阶奇观构成活态微缩河谷。',
      viewLineup: '七大作战兵模陈列',
      viewCloseup: '黄金时刻合兵前锋',
      captionLineup: '暖石陈列台实机渲染：攻城冲车、重盾长矛、长弓手、胸甲重骑、劲弩手、帝国火绳枪与野战青铜轻炮',
      captionCloseup: '河谷高地黄金时刻实机近景：盾枪前阵架矛、铁骑持枪待发、长弓拉满与轻炮手齐聚城下',
      rosterHeading: '九大兵种图鉴 · 择一检视',
      statHp: '生命',
      statAtk: '杀伤',
      statSpec: '专长',
      citadelEyebrow: 'MINIATURE TABLETOP CITADEL',
      citadelTitle: '浮雕城邦 · 邻接城区与三阶奇观',
      citadelLead: '按地形落子四大城区获取邻接增益，并沿石基、脚手架至竣工三阶段矗立河谷奇观。',
      wondersLabel: '三阶 3D 实景奇观',
      wonders: [
        { name: '大河水闸', sub: 'Great Sluice', desc: '驯水灌田，河谷粮产与航运枢纽' },
        { name: '石堡雄关', sub: 'Citadel Gate', desc: '锁钥双桥渡口，固若金汤的石筑防线' },
        { name: '观星高台', sub: 'Grand Observatory', desc: '俯瞰河谷星象，加速跨代科技尤里卡' }
      ],
      districts: [
        {
          id: 'citadel',
          badge: '+4 防 · +1★ 老兵',
          name: '城堡要塞与军营',
          sub: 'Citadel & Barracks',
          desc: '高台石堡与城墙卫戍河谷中枢，步兵军营使新募联队自带老兵星章与更高驻防。'
        },
        {
          id: 'academy',
          badge: '+1 科技 / 邻接山林',
          name: '大教堂与学院钟楼',
          sub: 'Cathedral & Academy',
          desc: '依偎林地山麓修建学院钟楼，叠加地形科研加成并触发四时代尤里卡飞跃。'
        },
        {
          id: 'smithy',
          badge: '+2 产能 · +2 金币',
          name: '工坊与商业集市',
          sub: 'Smithy & Market',
          desc: '工业工坊紧贴铁矿石场提升工时，河畔集市联动木桥商路源源不断汇入国库。'
        },
        {
          id: 'windmill',
          badge: '多格兴城 · 渡口咽喉',
          name: '风车麦田与石桥',
          sub: 'Windmill & Stone Bridge',
          desc: '三充能建造者开辟连片麦浪与渡河桥梁，既是粮草命脉，也是兵家必争的战术通道。'
        }
      ],
      units: [
        {
          id: 'pikeman',
          name: '重盾长矛兵',
          en: 'Heavy Pikeman',
          era: '时代 Ⅲ',
          role: '反骑中坚',
          icon: 'assets/icons/pikeman.svg',
          hp: 78, hpPct: 30,
          atk: 7, atkPct: 22,
          specLabel: '反骑 +15 · 护甲 1/1', specPct: 88,
          doctrine: '自动架枪迎击、二排超距刺击，结成 360° 空心方阵令最精锐的重骑冲锋寸步难行。'
        },
        {
          id: 'longbow',
          name: '长弓兵',
          en: 'Longbowman',
          era: '时代 Ⅲ',
          role: '远程压制',
          icon: 'assets/icons/archer.svg',
          hp: 48, hpPct: 19,
          atk: 9, atkPct: 28,
          specLabel: '射程 16.5（高地 19.0）', specPct: 72,
          doctrine: '高抛物线齐射覆盖渡口与桥头，敌兵逼近身侧时立即拔出腰斧转入近战肉搏。'
        },
        {
          id: 'crossbow',
          name: '劲弩手',
          en: 'Crossbowman',
          era: '时代 Ⅲ',
          role: '平射穿甲',
          icon: 'assets/icons/swords.svg',
          hp: 44, hpPct: 17,
          atk: 10, atkPct: 32,
          specLabel: '射程 13.5 · 穿甲劲矢', specPct: 68,
          doctrine: '低伸高速重弩矢撕裂板甲防线；水路商贸联邦可在时代 Ⅱ 提前雇佣商团劲弩。'
        },
        {
          id: 'arquebus',
          name: '帝国火绳枪兵',
          en: 'Imperial Arquebusier',
          era: '时代 Ⅳ',
          role: '火药破甲',
          icon: 'assets/icons/iron.svg',
          hp: 46, hpPct: 18,
          atk: 22, atkPct: 66,
          specLabel: '射程 21.0 · 铁与硝石', specPct: 84,
          doctrine: '铁矿与硝石催生的终极齐射火力，灼热铅弹穿甲震慑，瓦解重装骑士团。'
        },
        {
          id: 'cuirassier',
          name: '胸甲骑兵',
          en: 'Cuirassier',
          era: '时代 Ⅳ',
          role: '动能突击',
          icon: 'assets/icons/cavalry.svg',
          hp: 145, hpPct: 56,
          atk: 14, atkPct: 44,
          specLabel: '冲锋 +18 · 2.2× 击退', specPct: 95,
          doctrine: '五步态战马蓄势冲锋，以 2.2× 动能重创与击退撕开侧翼与远程脆弱队列。'
        },
        {
          id: 'cannon',
          name: '野战轻炮',
          en: 'Field Cannon',
          era: '时代 Ⅳ',
          role: '远程轰击',
          icon: 'assets/icons/cannon.svg',
          hp: 90, hpPct: 35,
          atk: 34, atkPct: 96,
          specLabel: '射程 42.0 · 3× 攻城', specPct: 100,
          doctrine: '后坐青铜炮管配点火炮手，径向溅射直击石墙与紧缩方阵，重塑桥头力量天平。'
        },
        {
          id: 'ram',
          name: '攻城冲车',
          en: 'Battering Ram',
          era: '时代 Ⅱ–Ⅳ',
          role: '破城重械',
          icon: 'assets/icons/siege-ram.svg',
          hp: 220, hpPct: 85,
          atk: 45, atkPct: 90,
          specLabel: '80% 箭矢抗性 · 攻城 45', specPct: 92,
          doctrine: '厚重木棚顶着漫天箭雨缓步抵近，专职撞碎敌方城堡、石墙与木栅要塞。'
        },
        {
          id: 'banner',
          name: '帅旗大营',
          en: 'War Banner HQ',
          era: '全时代',
          role: '军心枢纽',
          icon: 'assets/icons/banner.svg',
          hp: 260, hpPct: 100,
          atk: 0, atkPct: 15,
          specLabel: '9.5 格士气光环 · 远甲 5', specPct: 94,
          doctrine: '全军士气与阵型凝聚之本；夺取敌方帅旗或令其主力崩溃即定战场乾坤。'
        },
        {
          id: 'builder',
          name: '建造者',
          en: 'Artisan Builder',
          era: '时代 Ⅰ–Ⅳ',
          role: '河谷脊梁',
          icon: 'assets/icons/wheat.svg',
          hp: 40, hpPct: 16,
          atk: 0, atkPct: 10,
          specLabel: '3 充能（农奴制 +1）', specPct: 80,
          doctrine: '开垦麦田、采铁凿石、修路架桥的战略基石，以有限工次铸就繁盛城邦。'
        }
      ]
    },
    civilizations: {
      roman: 'Ⅳ',
      eyebrow: 'ILLUMINATED FOLIO · FOUR CIVILIZATIONS',
      title: '四大非对称文明与河谷剧本',
      lead: '同一片双桥河谷，四种截然不同的立国哲学——农耕筑垒、逐草迁营、山麓锻甲或通渠征税。',
      originLabel: '立国形态',
      unitLabel: '特色精锐',
      traitLabel: '文明特质',
      philosophyLabel: '开局韬略',
      scenariosTitle: '四大实机可玩剧本',
      scenariosSub: 'PLAYABLE CAMPAIGN SCENARIOS',
      civs: [
        {
          id: 'agrarian',
          name: '河谷农耕城邦',
          en: 'River Agrarian Polis',
          hex: '#245796',
          accent: '#ffcf69',
          icon: 'assets/icons/wheat.svg',
          origin: '定居农耕城邦',
          uniqueUnit: '重盾长矛方阵',
          traitName: '沃土水利',
          traitDesc: '均衡丰饶起步（10 粮 / 16 木 / 8 石 / 12 金），依托连片沃土与稳健城防横跨四时代。',
          philosophy: '沃土蓄粮、多格兴城，稳健跨代筑垒。'
        },
        {
          id: 'nomad',
          name: '草原游牧汗庭',
          en: 'Steppe Nomad Khanate',
          hex: '#8b3a22',
          accent: '#f5b841',
          icon: 'assets/icons/cavalry.svg',
          origin: '逐水草游牧汗庭',
          uniqueUnit: '草原游牧轻骑',
          traitName: '长生天骑射',
          traitDesc: '收拔大帐随牧草迁徙，全军骑兵获得 +10 行军机动，专精远程奔袭与截断粮道。',
          philosophy: '逐水草迁营，轻骑奔袭截粮。'
        },
        {
          id: 'artisan',
          name: '山麓工匠领主',
          en: 'Mountain Artisan Lords',
          hex: '#4a5d6e',
          accent: '#e3b34c',
          icon: 'assets/icons/castle.svg',
          origin: '山麓采矿筑堡领主',
          uniqueUnit: '铁砧重戟兵',
          traitName: '山岩匠魂',
          traitDesc: '建造工时产出 +25%，主堡与矿脉额外汲取石材铁矿，所有要塞享有 +1 额外城防。',
          philosophy: '精工采矿锻甲，工时与城防见长。'
        },
        {
          id: 'merchant',
          name: '水路商贸联邦',
          en: 'River Merchant League',
          hex: '#1f6b5a',
          accent: '#ffd86b',
          icon: 'assets/icons/caravan.svg',
          origin: '运河商埠城邦联邦',
          uniqueUnit: '商团雇佣弩手',
          traitName: '通渠巨贾',
          traitDesc: '丰厚开局国库（22 金），主城商税 +3 金、奢侈品 +2 金，斥候视野 +1 且时代 Ⅱ 可雇劲弩。',
          philosophy: '通渠征税、远航斥候与奢侈商贸。'
        }
      ],
      scenarios: [
        {
          id: 'twin-bridge',
          featured: true,
          badge: '招牌剧本',
          title: '双桥烽火',
          en: 'Twin-Bridge Beacon',
          meta: '时代 Ⅰ · 12 回合 · 河谷农耕城邦',
          desc: '守住西桥渡口，于 45° 双桥激战中迎击强敌叩关。'
        },
        {
          id: 'snow-siege',
          featured: false,
          badge: '围城死守',
          title: '雪夜守堡',
          en: 'Snow-Night Siege',
          meta: '时代 Ⅲ · 10 回合 · 山麓工匠领主',
          desc: '凛冬石堡危在旦夕，以重戟与城防熬过十回合强攻。'
        },
        {
          id: 'gunpowder',
          featured: false,
          badge: '火药决战',
          title: '火药破阵',
          en: 'Gunpowder Breakthrough',
          meta: '时代 Ⅳ · 8 回合 · 帝国先遣军',
          desc: '火绳枪齐射掩护青铜野战炮，强行仰攻敌军高地防线。'
        },
        {
          id: 'trade-race',
          featured: false,
          badge: '商道竞逐',
          title: '商道争锋',
          en: 'River Trade Rivalry',
          meta: '时代 Ⅰ · 20 回合 · 水路商贸联邦',
          desc: '贯通三座跨河桥梁，以商队金币与外交宗主权先拔头筹。'
        }
      ]
    },
    gallery: {
      roman: 'Ⅴ',
      eyebrow: 'IN-ENGINE GALLERY & CHRONICLE',
      title: '实机画廊与开发纪年',
      lead: '每一帧皆采自 Godot 4.7.2 + Rust 引擎真实运行画面，点击任意画幅进入全屏检视。',
      filters: [
        { id: 'selected', label: '精选 8 幅' },
        { id: 'beauty', label: '纯享 3D 渲染' },
        { id: 'gameplay', label: '完整实机界面' }
      ],
      zoomHint: '检视大图',
      chronicleTitle: '里程碑纪年',
      chronicleSub: 'VERIFIED GIT MILESTONES',
      milestones: [
        {
          date: '2026-12-18',
          tag: 'terrain-review-v1',
          commit: 'eafca44',
          title: '45° 地形浮雕与深度遮挡基线',
          desc: '确立 45° 浮雕地形、3D 共享深度遮挡与统一 0.58× 兵人尺度。'
        },
        {
          date: '2026-12-19',
          tag: 'valley-free-start-v1',
          commit: '65b4012',
          title: '自由开局河谷战略原型',
          desc: '落地自由建城、迷雾探索与战略军团行军骨架。'
        },
        {
          date: '2026-12-20',
          tag: 'valley-route-b-v1',
          commit: 'f0b0242',
          title: '路线 B 锁定 × 独立 RTS 核心',
          desc: '4+3+3 经济体系、多格城建与四时代演进；72 项 Rust 核心测试通过。'
        },
        {
          date: '2026-12-20',
          tag: 'civ6-aoe-3d-overhaul-v1',
          commit: 'c70b025',
          title: '古舆战略 × 3D 兵模全线革新',
          desc: '1591 航海图三层迷雾、邻接城区、九大 3D 雕塑兵种 MultiMesh 与 A1–A8 开源资产包全线合入。'
        }
      ],
      metrics: [
        { value: 'Rust 20 Hz', label: '确定性双层核心' },
        { value: '129 + 4', label: '自动化测试 · 0 Clippy 告警' },
        { value: '200+ 3D', label: 'MultiMesh 同屏兵模列阵' },
        { value: '8 Packs', label: '100% 开源与公域资产（A1–A8）' }
      ],
      items: [
        {
          id: 'g-battle-closeup',
          src: 'assets/media/shot-battle-closeup.webp',
          category: 'gameplay',
          selected: true,
          span: 'wide',
          tag: '45° 实机战场',
          title: '双桥激战 · 360° 自由环绕近景',
          desc: '西桥火药硝烟弥漫、空心长矛方阵迎敌，东桥铁骑对冲，二星老兵野战炮精准压阵。'
        },
        {
          id: 'g-strategy-map',
          src: 'assets/media/shot-strategy-map.webp',
          category: 'gameplay',
          selected: true,
          span: 'normal',
          tag: '古舆战略',
          title: '1591 航海古舆图与三层战争迷雾',
          desc: '双罗盘玫瑰、文化疆域与 3D 河谷主城在羊皮纸迷雾边缘自然过渡。'
        },
        {
          id: 'g-district-puzzle',
          src: 'assets/media/shot-district-puzzle.webp',
          category: 'gameplay',
          selected: true,
          span: 'normal',
          tag: '城区拼图',
          title: '邻接加成落子预览（学院 +4 科研）',
          desc: '金色连线实时标注山林与城区的邻接收益，一格之差决定时代跃升速度。'
        },
        {
          id: 'g-troops-closeup',
          src: 'assets/beauty/beauty-troops-closeup.webp',
          category: 'beauty',
          selected: true,
          span: 'normal',
          tag: '纯享 3D',
          title: '黄金时刻合兵前锋阵型',
          desc: '重骑、盾矛、长弓、火绳枪与青铜轻炮于斜阳高地协同推进。'
        },
        {
          id: 'g-tech-tree',
          src: 'assets/media/shot-tech-tree.webp',
          category: 'gameplay',
          selected: true,
          span: 'normal',
          tag: '四时代科技',
          title: '拓荒至火药帝国 · 尤里卡科技谱系',
          desc: '跨越拓荒、青铜铁器、城堡与火药帝国四个时代，以行动触发尤里卡加速。'
        },
        {
          id: 'g-battle-brief',
          src: 'assets/media/shot-battle-brief.webp',
          category: 'gameplay',
          selected: true,
          span: 'normal',
          tag: '双层衔接',
          title: '羊皮纸战前简报 · 亲临或速算',
          desc: '直观对照双方联队编制，自由择取亲临 45° 渡口指挥或 Rust 速算战果。'
        },
        {
          id: 'g-citadels',
          src: 'assets/beauty/beauty-citadels-diorama.webp',
          category: 'beauty',
          selected: true,
          span: 'wide',
          tag: '纯享 3D',
          title: '微缩河谷城堡与三阶奇观沙盘',
          desc: '阶梯绿地、石筑高堡、大教堂奇观、水车石桥与金色麦浪浓缩于胡桃木黄铜底座。'
        },
        {
          id: 'g-drill-siege',
          src: 'assets/media/shot-drill-siege.webp',
          category: 'gameplay',
          selected: true,
          span: 'normal',
          tag: '演武沙盒',
          title: '自由演武场 · 林缘掩护与拖曳布阵',
          desc: '长弓手借树林减免 35% 箭伤，实时拖曳队列槽位验证重骑、攻城车与炮兵协同。'
        },
        {
          id: 'g-war-beacon',
          src: 'assets/media/shot-war-beacon.webp',
          category: 'gameplay',
          selected: false,
          span: 'normal',
          tag: '战局警报',
          title: '双桥烽火 · 河谷敌袭战报',
          desc: '烽火警报瞬间贯通大战略版图与即时战术渡口。'
        },
        {
          id: 'g-battle-bridge',
          src: 'assets/media/shot-battle-bridge.webp',
          category: 'gameplay',
          selected: false,
          span: 'normal',
          tag: '45° 全景',
          title: '双桥全景实机指挥栏',
          desc: '三区战术指挥栏与抛物线箭矢轨迹一览无余。'
        },
        {
          id: 'g-valley-beauty',
          src: 'assets/beauty/beauty-valley-panorama.webp',
          category: 'beauty',
          selected: false,
          span: 'normal',
          tag: '纯享 3D',
          title: '无 HUD 河谷古舆全景',
          desc: '双木桥横跨碧蓝急流，古地图迷雾环绕整片初创领地。'
        },
        {
          id: 'g-battle-beauty',
          src: 'assets/beauty/beauty-battle-panorama.webp',
          category: 'beauty',
          selected: false,
          span: 'normal',
          tag: '纯享 3D',
          title: '无 HUD 45° 双桥激战全景',
          desc: '东西两桥同步交火，炮焰、枪烟与马蹄扬尘尽收眼底。'
        },
        {
          id: 'g-troops-lineup',
          src: 'assets/beauty/beauty-troops-lineup.webp',
          category: 'beauty',
          selected: false,
          span: 'normal',
          tag: '纯享 3D',
          title: '七大作战兵模陈列馆',
          desc: '纯代码雕塑的七大核心作战单位于黄铜石台同堂亮相。'
        }
      ]
    },
    footer: {
      tagline: '方寸河谷定策，双桥铁骑决胜',
      watchTrailer: '观看实机预告',
      creditsBtn: '开源素材署名 Credits',
      githubBtn: 'GitHub 仓库',
      copyEmail: '复制邮箱',
      copied: '已复制',
      note: '独立开发项目 · 采用 100% 开源及公域第三方美术/音频/字体资产（详见 Credits 署名清单）。'
    },
    modals: {
      trailerTitle: '《铁与麦 / Iron & Wheat》40 秒实机演示',
      trailerSub: '全段录自 Godot 4.7.2 + Rust 引擎实机运行：极简美学、三大自主 AI 邻邦、原地交锋 × 1:1 实景下潜，含原声交响乐与战地拟音。',
      creditsTitle: '开源素材与公域资产署名',
      creditsSub: '完整辑录自项目 CREDITS_A1–A8 协议清单，严格遵守 CC-BY-SA 3.0 / CC-BY / SIL OFL / MIT / CC0 许可条款。',
      creditsWebHeading: '本官网直接使用的衍生与展示素材',
      creditsPacksHeading: '完整游戏资产包清单（A1 – A8）',
      creditsModLabel: '修改与衍生声明',
      creditsNoticeLabel: '版权要求',
      creditsSource: '上游来源',
      creditsLoading: '正在载入署名清单…',
      creditsError: '无法读取署名清单，请确认通过 HTTP 服务访问本页。'
    }
  },

  en: {
    meta: {
      lang: 'en',
      title: 'Iron & Wheat — Historical 4X Strategy × Real-Time 3D Tactics',
      description: 'Rule the Valley by Chart. Win the Bridge by Steel. A historical indie game uniting a 1591 Portolan 4X valley with live 45° 3D tactical battles.'
    },
    a11y: {
      skipToMain: 'Skip to main content',
      navLabel: 'Primary navigation',
      mobileMenuOpen: 'Open navigation menu',
      mobileMenuClose: 'Close navigation menu',
      audioToggle: 'Play or pause orchestral soundtrack preview',
      audioSwitch: 'Switch soundtrack preview track',
      langSwitch: 'Switch language',
      splitSlider: 'Drag to compare the 1591 Portolan strategic valley with the 45-degree live battlefield',
      closeModal: 'Close dialog',
      prevImage: 'Previous image',
      nextImage: 'Next image'
    },
    nav: {
      brandZh: '铁与麦',
      brandEn: 'IRON & WHEAT',
      dualLayer: 'Dual-Layer',
      arsenal: 'Arsenal',
      civilizations: 'Civilizations',
      gallery: 'Gallery',
      audioOff: 'Score · Muted',
      audioDawn: 'Sunrise',
      audioTheme: 'Honor Bound',
      switchTrackHint: 'Next'
    },
    hero: {
      eyebrow: 'HISTORICAL STRATEGY × REAL-TIME 3D TACTICS',
      titleZh: '铁与麦',
      titleEn: 'IRON & WHEAT',
      slogan: 'Rule the Valley by Chart. Win the Bridge by Steel.',
      ctaTrailer: 'Watch 40s Gameplay Reel',
      ctaExplore: 'Explore the Diorama',
      scrollCue: 'Unfurl the Chart'
    },
    dualLayer: {
      roman: 'Ⅰ',
      eyebrow: 'DUAL-LAYER ARCHITECTURE',
      title: 'One Valley, Two Scales of Command',
      lead: 'Shape cities and march routes across a 1591 Portolan chart—then drop directly onto the 45° twin bridges when steel meets steel.',
      labelLeft: 'STRATEGIC LAYER · 1591 PORTOLAN',
      labelRight: '45° LIVE BATTLEFIELD · RTS TACTICS',
      presetStrategy: 'Ⅰ · Strategy 85%',
      presetSplit: 'Split 50%',
      presetBattle: 'Ⅱ · 45° Battle 15%',
      hudToggleBeauty: 'Toggle Live HUD',
      hudToggleLive: 'View HUD-Free 3D',
      hudHintBeauty: 'Viewing: HUD-free Godot 4.7.2 in-engine 3D renders',
      hudHintLive: 'Viewing: Authentic full-HUD gameplay captures (Portolan HUD × 3-zone command bar)',
      steps: [
        {
          num: '01',
          title: 'Portolan Fog & Adjacency',
          desc: 'Three-layer parchment fog, district adjacency bonuses, and 3-charge builders forge your grain, iron, and science.'
        },
        {
          num: '02',
          title: 'Take the Ford in Person',
          desc: 'When armies collide, command the live 45° twin-bridge clash yourself—or dispatch deterministic Rust 20 Hz fast-resolve.'
        },
        {
          num: '03',
          title: 'Deterministic Write-Back',
          desc: 'Surviving ranks, broken morale, and earned veteran stars return directly to the strategic map without a seam.'
        }
      ]
    },
    tactics: {
      roman: 'Ⅱ',
      eyebrow: 'COMMANDER’S WAR TABLE',
      title: 'Formations & Counters · Non-Crossing Reform',
      lead: 'Test the live tactical rules on the commander’s table—reform without path-crossing, then weather a Cuirassier charge or Longbow volley.',
      badge: 'INTERACTIVE SIMULATION · PURE CANVAS',
      formationsLabel: 'Formation',
      actionsLabel: 'Tactical Test',
      formations: [
        { id: 'line', key: 'Z', label: 'Line', sub: '横阵' },
        { id: 'square', key: 'X', label: 'Square', sub: '空心方阵' },
        { id: 'loose', key: 'C', label: 'Loose', sub: '散阵' },
        { id: 'wedge', key: 'V', label: 'Wedge', sub: '楔形冲锋' }
      ],
      actions: {
        cavalry: 'Test Cavalry Charge',
        volley: 'Test Arrow Volley',
        reset: 'Re-form Ranks'
      },
      outcomes: {
        idle: 'Select [Z/X/C/V] for Hungarian non-crossing reformation, then trigger a Cavalry Charge or Arrow Volley.',
        reset: 'Regiment re-formed on the war table—choose a formation or launch a tactical test.',
        form_line: '[Line] Broad shield-and-pike frontage for balanced melee output, yet vulnerable to flanking horse.',
        form_square: '[Hollow Square] 360° braced pikes trigger 2.8× anti-cavalry counter—at the cost of dense exposure to volleys and cannon.',
        form_loose: '[Loose] Dispersed spacing sharply mitigates arrow volleys and artillery splash, but folds under heavy cavalry impact.',
        form_wedge: '[Wedge] Spearhead momentum concentrates mass to puncture thin lines with 2.2× charge knockback.',
        cav_vs_square: 'BraceCounter 2.8×! Hollow Square halts the Cuirassier charge dead against a 360° hedge of pikes.',
        cav_vs_line: 'Line under pressure! Heavy horse slams the front rank—shields hold the ground, but casualties mount.',
        cav_vs_loose: 'Line shattered! Momentum Charge 2.2× cleaves straight through dispersed ranks with heavy knockback.',
        cav_vs_wedge: 'Spearhead clash! Opposing wedges collide at speed—veteran stars and impact momentum decide the breach.',
        volley_vs_loose: 'Volley mitigated! Loose spacing spreads the high-arc barrage and blunts splash density.',
        volley_vs_tight: 'Heavy casualties! Compact ranks absorb concentrated arrow fall across the kill zone.'
      }
    },
    arsenal: {
      roman: 'Ⅲ',
      eyebrow: '3D SCULPTED ARSENAL & CITADEL DIORAMA',
      title: 'Sculpted 3D Regiments & Miniature Citadels',
      lead: 'Nine cross-era archetypes rendered via MultiMesh; stepped citadels, adjacency districts, and three-stage Wonders rise from the tabletop valley.',
      viewLineup: '7 Combat Archetypes Lineup',
      viewCloseup: 'Golden-Hour Vanguard',
      captionLineup: 'In-engine travertine gallery: Battering Ram, Heavy Pikeman, Longbowman, Cuirassier, Crossbowman, Arquebusier & Field Cannon.',
      captionCloseup: 'Golden-hour vanguard on the sunlit ridge: braced pikes, charging horse, drawn yew bows, and a gleaming bronze field piece.',
      rosterHeading: '9-Archetype Roster · Select to Inspect',
      statHp: 'Health',
      statAtk: 'Attack',
      statSpec: 'Doctrine',
      citadelEyebrow: 'MINIATURE TABLETOP CITADEL',
      citadelTitle: 'Living Citadels · Districts & 3-Stage Wonders',
      citadelLead: 'Place four districts for terrain adjacency bonuses and raise three monumental Wonders from stone plinth to timber scaffolding to completion.',
      wondersLabel: 'Three 3-Stage 3D Wonders',
      wonders: [
        { name: 'Great Sluice', sub: '大河水闸', desc: 'Tames the valley river for fertile yields and trade.' },
        { name: 'Citadel Gate', sub: '石堡雄关', desc: 'Locks the twin bridges behind unyielding stone walls.' },
        { name: 'Grand Observatory', sub: '观星高台', desc: 'Crowns the high ridge, accelerating era Eurekas.' }
      ],
      districts: [
        {
          id: 'citadel',
          badge: '+4 Def · +1★ Veterans',
          name: 'Citadel & Barracks',
          sub: '城堡要塞与军营',
          desc: 'Crowned keeps fortify the valley heart while Barracks muster regiments with instant veteran stars.'
        },
        {
          id: 'academy',
          badge: '+1 Sci / Peaks & Woods',
          name: 'Cathedral & Academy',
          sub: '大教堂与学院钟楼',
          desc: 'Nestle the Academy Belfry beside ridges and groves to compound science yields and unlock Eurekas.'
        },
        {
          id: 'smithy',
          badge: '+2 Prod · +2 Gold',
          name: 'Smithy & Market',
          sub: '工坊与商业集市',
          desc: 'Forge-works adjacent to iron and stone multiply labor while riverside Markets tax every bridge crossing.'
        },
        {
          id: 'windmill',
          badge: 'Multi-Tile · Bridge Choke',
          name: 'Windmill & Stone Bridge',
          sub: '风车麦田与石桥',
          desc: 'Three-charge Builders raise golden wheatfields and river bridges—your empire’s breadbasket and battlefield.'
        }
      ],
      units: [
        {
          id: 'pikeman',
          name: 'Heavy Pikeman',
          en: '重盾长矛兵',
          era: 'Era Ⅲ',
          role: 'Anti-Cavalry Core',
          icon: 'assets/icons/pikeman.svg',
          hp: 78, hpPct: 30,
          atk: 7, atkPct: 22,
          specLabel: 'Anti-Cav +15 · Armor 1/1', specPct: 88,
          doctrine: 'Braces automatically with 2nd-rank reach; a 360° Hollow Square stops charging Cuirassiers dead.'
        },
        {
          id: 'longbow',
          name: 'Longbowman',
          en: '长弓兵',
          era: 'Era Ⅲ',
          role: 'Ranged Volley',
          icon: 'assets/icons/archer.svg',
          hp: 48, hpPct: 19,
          atk: 9, atkPct: 28,
          specLabel: 'Range 16.5 (19.0 High)', specPct: 72,
          doctrine: 'High-arc yew volleys blanket bridgeheads; draws a belt axe when forced into close melee.'
        },
        {
          id: 'crossbow',
          name: 'Crossbowman',
          en: '劲弩手',
          era: 'Era Ⅲ',
          role: 'Armor-Piercing',
          icon: 'assets/icons/swords.svg',
          hp: 44, hpPct: 17,
          atk: 10, atkPct: 32,
          specLabel: 'Range 13.5 · Heavy Bolt', specPct: 68,
          doctrine: 'Flat high-velocity bolts punch through plate; hired one era early by the River Merchant League.'
        },
        {
          id: 'arquebus',
          name: 'Imperial Arquebusier',
          en: '帝国火绳枪兵',
          era: 'Era Ⅳ',
          role: 'Black Powder',
          icon: 'assets/icons/iron.svg',
          hp: 46, hpPct: 18,
          atk: 22, atkPct: 66,
          specLabel: 'Range 21.0 · Iron & Saltpeter', specPct: 84,
          doctrine: 'Fueled by Iron and Saltpeter, delivering armor-shattering lead volleys that break heavy knights.'
        },
        {
          id: 'cuirassier',
          name: 'Cuirassier',
          en: '胸甲骑兵',
          era: 'Era Ⅳ',
          role: 'Shock Cavalry',
          icon: 'assets/icons/cavalry.svg',
          hp: 145, hpPct: 56,
          atk: 14, atkPct: 44,
          specLabel: 'Charge +18 · 2.2× Impact', specPct: 95,
          doctrine: 'Five-gait warhorse momentum charge delivers 2.2× impact damage and knockback into exposed flanks.'
        },
        {
          id: 'cannon',
          name: 'Field Cannon',
          en: '野战轻炮',
          era: 'Era Ⅳ',
          role: 'Field Artillery',
          icon: 'assets/icons/cannon.svg',
          hp: 90, hpPct: 35,
          atk: 34, atkPct: 96,
          specLabel: 'Range 42.0 · 3× Siege', specPct: 100,
          doctrine: 'Recoiling bronze barrel with linstock gunner; radial splash shatters stone walls and tight squares.'
        },
        {
          id: 'ram',
          name: 'Battering Ram',
          en: '攻城冲车',
          era: 'Era Ⅱ–Ⅳ',
          role: 'Siege Engine',
          icon: 'assets/icons/siege-ram.svg',
          hp: 220, hpPct: 85,
          atk: 45, atkPct: 90,
          specLabel: '80% Arrow Resist · Siege 45', specPct: 92,
          doctrine: 'Timber shed shrugs off arrow rain while pounding keeps, curtain walls, and gatehouses to rubble.'
        },
        {
          id: 'banner',
          name: 'War Banner HQ',
          en: '帅旗大营',
          era: 'All Eras',
          role: 'Morale Standard',
          icon: 'assets/icons/banner.svg',
          hp: 260, hpPct: 100,
          atk: 0, atkPct: 15,
          specLabel: '9.5-Tile Morale Aura · R.Arm 5', specPct: 94,
          doctrine: 'Heart of the host’s cohesion; seizing the enemy standard or routing their army wins the field.'
        },
        {
          id: 'builder',
          name: 'Artisan Builder',
          en: '建造者',
          era: 'Era Ⅰ–Ⅳ',
          role: 'Strategic Spine',
          icon: 'assets/icons/wheat.svg',
          hp: 40, hpPct: 16,
          atk: 0, atkPct: 10,
          specLabel: '3 Charges (4 w/ Serfdom)', specPct: 80,
          doctrine: 'Strategic valley backbone raising farms, mines, roads, quarries, and timber bridges.'
        }
      ]
    },
    civilizations: {
      roman: 'Ⅳ',
      eyebrow: 'ILLUMINATED FOLIO · FOUR CIVILIZATIONS',
      title: 'Four Asymmetric Realms & Valley Scenarios',
      lead: 'One twin-bridge river valley, four sovereign paths—agrarian masonry, migrating steppe camps, highland forges, or canal tolls.',
      originLabel: 'Polity',
      unitLabel: 'Unique Unit',
      traitLabel: 'Signature Trait',
      philosophyLabel: 'Opening Doctrine',
      scenariosTitle: 'Four Playable Scenarios',
      scenariosSub: 'CURATED HISTORICAL FLASHPOINTS',
      civs: [
        {
          id: 'agrarian',
          name: 'River Agrarian Polis',
          en: '河谷农耕城邦',
          hex: '#245796',
          accent: '#ffcf69',
          icon: 'assets/icons/wheat.svg',
          origin: 'Settled Agrarian Polis',
          uniqueUnit: 'Heavy Shield Pike Phalanx',
          traitName: 'Fertile Irrigation',
          traitDesc: 'Balanced opening stores (10 Food / 16 Wood / 8 Stone / 12 Gold); resilient multi-tile farmland and steady fortification across all four eras.',
          philosophy: 'Fertile plains, multi-tile masonry, and steady rise across four eras.'
        },
        {
          id: 'nomad',
          name: 'Steppe Nomad Khanate',
          en: '草原游牧汗庭',
          hex: '#8b3a22',
          accent: '#f5b841',
          icon: 'assets/icons/cavalry.svg',
          origin: 'Mobile Steppe Khanate',
          uniqueUnit: 'Steppe Nomad Light Cavalry',
          traitName: 'Rider of the Eternal Sky',
          traitDesc: 'Pack camp and migrate across grazing lands; all cavalry gain +10 march mobility for swift flanking and supply raids.',
          philosophy: 'Strike camp with the wind; outflank supply lines with swift steppe riders.'
        },
        {
          id: 'artisan',
          name: 'Mountain Artisan Lords',
          en: '山麓工匠领主',
          hex: '#4a5d6e',
          accent: '#e3b34c',
          icon: 'assets/icons/castle.svg',
          origin: 'Highland Mason-Lords',
          uniqueUnit: 'Anvil Heavy Halberdiers',
          traitName: 'Craft of Stone & Anvil',
          traitDesc: '+25% construction work-point output; bonus stone and iron from keeps and mines; +1 extra fortress defense.',
          philosophy: 'Master masons and forgemasters—faster works, richer iron veins, unyielding stone keeps.'
        },
        {
          id: 'merchant',
          name: 'River Merchant League',
          en: '水路商贸联邦',
          hex: '#1f6b5a',
          accent: '#ffd86b',
          icon: 'assets/icons/caravan.svg',
          origin: 'Canal Trade Confederacy',
          uniqueUnit: 'Guild Mercenary Crossbowmen',
          traitName: 'Masters of the Tollway',
          traitDesc: 'Rich treasury (22 Gold), +3 Gold capital trade tax & +2 Gold luxury bonus, +1 scout vision, and Era Ⅱ guild crossbows.',
          philosophy: 'Deep coffers, far-seeing scouts, lucrative luxury tolls, and early guild crossbows.'
        }
      ],
      scenarios: [
        {
          id: 'twin-bridge',
          featured: true,
          badge: 'Flagship',
          title: 'Twin-Bridge Beacon',
          en: '双桥烽火',
          meta: 'Era Ⅰ · 12 Turns · Agrarian Polis',
          desc: 'Hold the West Bridge ford and repel an incursion in live 45° command.'
        },
        {
          id: 'snow-siege',
          featured: false,
          badge: 'Siege Defense',
          title: 'Snow-Night Siege',
          en: '雪夜守堡',
          meta: 'Era Ⅲ · 10 Turns · Mountain Artisan Lords',
          desc: 'Endure ten bitter winter turns behind highland walls and heavy halberds.'
        },
        {
          id: 'gunpowder',
          featured: false,
          badge: 'Artillery',
          title: 'Gunpowder Breakthrough',
          en: '火药破阵',
          meta: 'Era Ⅳ · 8 Turns · Imperial Vanguard',
          desc: 'Storm an entrenched ridge beneath arquebus volleys and bronze cannon fire.'
        },
        {
          id: 'trade-race',
          featured: false,
          badge: 'Mercantile',
          title: 'River Trade Rivalry',
          en: '商道争锋',
          meta: 'Era Ⅰ · 20 Turns · Merchant League',
          desc: 'Outmaneuver rivals across three river bridges in a race of coin and envoys.'
        }
      ]
    },
    gallery: {
      roman: 'Ⅴ',
      eyebrow: 'IN-ENGINE GALLERY & CHRONICLE',
      title: 'In-Engine Gallery & Chronicle',
      lead: 'Every frame captured directly from Godot 4.7.2 + Rust—select any plate to inspect in fullscreen.',
      filters: [
        { id: 'selected', label: 'Curated 8' },
        { id: 'beauty', label: 'HUD-Free 3D' },
        { id: 'gameplay', label: 'Live UI Captures' }
      ],
      zoomHint: 'Inspect',
      chronicleTitle: 'Development Chronicle',
      chronicleSub: 'VERIFIED GIT MILESTONES',
      milestones: [
        {
          date: '2026-12-18',
          tag: 'terrain-review-v1',
          commit: 'eafca44',
          title: '45° Relief & Depth Occlusion Baseline',
          desc: 'Established 45° stepped terrain relief, shared 3D depth occlusion, and unified 0.58× troop scale.'
        },
        {
          date: '2026-12-19',
          tag: 'valley-free-start-v1',
          commit: '65b4012',
          title: 'Free-Start Strategic Valley Prototype',
          desc: 'Delivered free city founding, parchment fog exploration, and overland army marches.'
        },
        {
          date: '2026-12-20',
          tag: 'valley-route-b-v1',
          commit: 'f0b0242',
          title: 'Route B Lock × Standalone RTS Core',
          desc: 'Locked 4+3+3 economy, multi-tile works, and 4 eras alongside a 72-test deterministic Rust RTS MVP.'
        },
        {
          date: '2026-12-20',
          tag: 'civ6-aoe-3d-overhaul-v1',
          commit: 'c70b025',
          title: 'Portolan 4X × 3D MultiMesh Overhaul',
          desc: '1591 3-layer fog, adjacency districts, 9 sculpted 3D archetypes via MultiMesh, and 8 open-license studio packs (A1–A8).'
        }
      ],
      metrics: [
        { value: 'Rust 20 Hz', label: 'Deterministic Dual-Layer Core' },
        { value: '129 + 4', label: 'Automated Tests · 0 Clippy Warnings' },
        { value: '200+ 3D', label: 'MultiMesh Units on Field' },
        { value: '8 Packs', label: '100% Open & Public-Domain Assets' }
      ],
      items: [
        {
          id: 'g-battle-closeup',
          src: 'assets/media/shot-battle-closeup.webp',
          category: 'gameplay',
          selected: true,
          span: 'wide',
          tag: '45° Live Battle',
          title: 'Twin-Bridge Clash · 360° Orbited Closeup',
          desc: 'Hollow-square pikes amidst volumetric gunsmoke on the west bridge, cavalry clash on the east, and a 2-star veteran field cannon.'
        },
        {
          id: 'g-strategy-map',
          src: 'assets/media/shot-strategy-map.webp',
          category: 'gameplay',
          selected: true,
          span: 'normal',
          tag: 'Portolan 4X',
          title: '1591 Portolan Parchment & 3-Layer Fog',
          desc: 'Dual engraved compass roses, cultural borders, and a 3D KayKit keep emerging from warm sepia fog.'
        },
        {
          id: 'g-district-puzzle',
          src: 'assets/media/shot-district-puzzle.webp',
          category: 'gameplay',
          selected: true,
          span: 'normal',
          tag: 'District Puzzle',
          title: 'Adjacency Placement Preview (+4 Science)',
          desc: 'Golden adjacency links illuminate terrain bonuses before committing a district to the hex grid.'
        },
        {
          id: 'g-troops-closeup',
          src: 'assets/beauty/beauty-troops-closeup.webp',
          category: 'beauty',
          selected: true,
          span: 'normal',
          tag: 'HUD-Free 3D',
          title: 'Golden-Hour Combined-Arms Vanguard',
          desc: 'Cuirassiers, braced pikes, drawn longbows, arquebusier, and bronze field cannon beneath a distant keep.'
        },
        {
          id: 'g-tech-tree',
          src: 'assets/media/shot-tech-tree.webp',
          category: 'gameplay',
          selected: true,
          span: 'normal',
          tag: 'Four Eras',
          title: 'Tech Tree & Action-Driven Eurekas',
          desc: 'Advance from Pioneer to Bronze & Iron, Castle, and Gunpowder & Empire with field-triggered Eurekas.'
        },
        {
          id: 'g-battle-brief',
          src: 'assets/media/shot-battle-brief.webp',
          category: 'gameplay',
          selected: true,
          span: 'normal',
          tag: 'Seamless Bridge',
          title: 'Pre-Battle Parchment Briefing',
          desc: 'Compare opposing regiments and choose 45° live command or deterministic Rust fast-resolve.'
        },
        {
          id: 'g-citadels',
          src: 'assets/beauty/beauty-citadels-diorama.webp',
          category: 'beauty',
          selected: true,
          span: 'wide',
          tag: 'HUD-Free 3D',
          title: 'Tabletop Citadel & 3-Stage Wonders Diorama',
          desc: 'Stepped emerald acropolis, Cathedral Wonder, Academy Belfry, Stone Arch Bridge, and Windmill on a walnut-brass plinth.'
        },
        {
          id: 'g-drill-siege',
          src: 'assets/media/shot-drill-siege.webp',
          category: 'gameplay',
          selected: true,
          span: 'normal',
          tag: 'Drill Sandbox',
          title: 'Forest Cover & Live Drag Formation Slots',
          desc: 'Longbowmen shelter under timber (-35% arrow damage) while testing siege rams, horse, and field artillery.'
        },
        {
          id: 'g-war-beacon',
          src: 'assets/media/shot-war-beacon.webp',
          category: 'gameplay',
          selected: false,
          span: 'normal',
          tag: 'War Alert',
          title: 'Twin-Bridge Beacon Raid Dispatch',
          desc: 'Real-time raid alerts bridge the turn-based valley chart straight into the live river ford.'
        },
        {
          id: 'g-battle-bridge',
          src: 'assets/media/shot-battle-bridge.webp',
          category: 'gameplay',
          selected: false,
          span: 'normal',
          tag: '45° Wide',
          title: 'Wide 45° Command Across Both Bridges',
          desc: 'Three-zone command HUD framing volley arcs, veteran stars, and simultaneous bridge engagements.'
        },
        {
          id: 'g-valley-beauty',
          src: 'assets/beauty/beauty-valley-panorama.webp',
          category: 'beauty',
          selected: false,
          span: 'normal',
          tag: 'HUD-Free 3D',
          title: 'Unobstructed 1591 Strategic Valley',
          desc: 'Turquoise whitewater and twin wooden bridges nestled inside hand-inked cartographic fog.'
        },
        {
          id: 'g-battle-beauty',
          src: 'assets/beauty/beauty-battle-panorama.webp',
          category: 'beauty',
          selected: false,
          span: 'normal',
          tag: 'HUD-Free 3D',
          title: 'Unobstructed 45° Twin-Bridge Battle',
          desc: 'Muzzle flashes, volumetric gunsmoke, and steel sparks along both contested river crossings.'
        },
        {
          id: 'g-troops-lineup',
          src: 'assets/beauty/beauty-troops-lineup.webp',
          category: 'beauty',
          selected: false,
          span: 'normal',
          tag: 'HUD-Free 3D',
          title: 'Seven Combat Archetypes Gallery',
          desc: 'Pure-code sculpted 3D units displayed on brass-trimmed travertine plinths.'
        }
      ]
    },
    footer: {
      tagline: 'Rule the Valley by Chart. Win the Bridge by Steel.',
      watchTrailer: 'Watch Gameplay Reel',
      creditsBtn: 'Open-License Credits',
      githubBtn: 'GitHub Repository',
      copyEmail: 'Copy',
      copied: 'Copied',
      note: 'Independent game project built with 100% open-licensed & public-domain third-party art, audio, and fonts (see Credits).'
    },
    modals: {
      trailerTitle: 'Iron & Wheat — 40s In-Engine Gameplay Reel',
      trailerSub: 'Captured directly from Godot 4.7.2 + Rust: minimalist UI, 3 autonomous AI rivals, zero-cut skirmishes & 1:1 dive-in battles with orchestral score and live foley.',
      creditsTitle: 'Open-License & Public-Domain Credits',
      creditsSub: 'Compiled verbatim from CREDITS_A1–A8 in compliance with CC-BY-SA 3.0, CC-BY, SIL OFL 1.1, MIT, and CC0 terms.',
      creditsWebHeading: 'Direct Web Showcase & Derivative Assets',
      creditsPacksHeading: 'Complete Game Asset Packs (A1 – A8)',
      creditsModLabel: 'Modifications & ShareAlike',
      creditsNoticeLabel: 'Attribution Notice',
      creditsSource: 'Source',
      creditsLoading: 'Loading attribution ledger…',
      creditsError: 'Unable to load credits.json. Please view this site over HTTP/HTTPS.'
    }
  }
};
