// Selector names are sourced from the supplied SillyTavern area guide and theme CSS.
export const TARGETS = [
  {
    "group": "01 整个页面与加载画面",
    "selector": "body",
    "label": "网页整体 字体和默认文字样式从这里开始",
    "id": "target-001"
  },
  {
    "group": "01 整个页面与加载画面",
    "selector": "#preloader",
    "label": "启动时的加载层",
    "id": "target-002"
  },
  {
    "group": "01 整个页面与加载画面",
    "selector": "#bg1",
    "label": "主背景层",
    "id": "target-003"
  },
  {
    "group": "01 整个页面与加载画面",
    "selector": "#sheld",
    "label": "聊天主容器 包着聊天记录和输入区",
    "id": "target-004"
  },
  {
    "group": "01 整个页面与加载画面",
    "selector": "#sheldheader",
    "label": "聊天主容器的拖动把手",
    "id": "target-005"
  },
  {
    "group": "02 顶栏和抽屉开关",
    "selector": "#top-bar",
    "label": "顶栏背景层",
    "id": "target-006"
  },
  {
    "group": "02 顶栏和抽屉开关",
    "selector": "#top-settings-holder",
    "label": "顶栏功能模块的容器",
    "id": "target-007"
  },
  {
    "group": "02 顶栏和抽屉开关",
    "selector": ".drawer",
    "label": "一个顶栏功能模块",
    "id": "target-008"
  },
  {
    "group": "02 顶栏和抽屉开关",
    "selector": ".drawer-toggle",
    "label": "模块的展开与收起开关",
    "id": "target-009"
  },
  {
    "group": "02 顶栏和抽屉开关",
    "selector": ".drawer-icon",
    "label": "模块入口图标",
    "id": "target-010"
  },
  {
    "group": "02 顶栏和抽屉开关",
    "selector": ".drawer-content",
    "label": "打开后的面板内容",
    "id": "target-011"
  },
  {
    "group": "02 顶栏和抽屉开关",
    "selector": ".openDrawer",
    "label": "面板已打开的状态",
    "id": "target-012"
  },
  {
    "group": "02 顶栏和抽屉开关",
    "selector": ".closedDrawer",
    "label": "面板已收起的状态",
    "id": "target-013"
  },
  {
    "group": "02 顶栏和抽屉开关",
    "selector": ".openIcon",
    "label": "入口图标的打开状态",
    "id": "target-014"
  },
  {
    "group": "02 顶栏和抽屉开关",
    "selector": ".closedIcon",
    "label": "入口图标的收起状态",
    "id": "target-015"
  },
  {
    "group": "02 顶栏和抽屉开关",
    "selector": ".drag-grabber",
    "label": "可拖动把手",
    "id": "target-016"
  },
  {
    "group": "02 顶栏和抽屉开关",
    "selector": ".fillLeft",
    "label": "左侧填充面板的布局类",
    "id": "target-017"
  },
  {
    "group": "02 顶栏和抽屉开关",
    "selector": ".fillRight",
    "label": "右侧填充面板的布局类",
    "id": "target-018"
  },
  {
    "group": "03 聊天消息的整体外观",
    "selector": "#chat",
    "label": "全部聊天记录",
    "id": "target-019"
  },
  {
    "group": "03 聊天消息的整体外观",
    "selector": "#chat .mes",
    "label": "一条消息的外层 包含头像和正文等",
    "id": "target-020"
  },
  {
    "group": "03 聊天消息的整体外观",
    "selector": "#chat .mes[is_user=\"true\"]",
    "label": "用户发出的消息",
    "id": "target-021"
  },
  {
    "group": "03 聊天消息的整体外观",
    "selector": "#chat .mes[is_user=\"false\"]",
    "label": "非用户消息 也可能包含系统消息",
    "id": "target-022"
  },
  {
    "group": "03 聊天消息的整体外观",
    "selector": "#chat .mes .mes_block",
    "label": "消息内容区域 用它做气泡更方便",
    "id": "target-023"
  },
  {
    "group": "03 聊天消息的整体外观",
    "selector": "#chat .mes .mes_text",
    "label": "消息正文",
    "id": "target-024"
  },
  {
    "group": "03 聊天消息的整体外观",
    "selector": "#chat .mes .ch_name",
    "label": "消息中的名字",
    "id": "target-025"
  },
  {
    "group": "03 聊天消息的整体外观",
    "selector": "#chat .mes .timestamp",
    "label": "消息时间戳",
    "id": "target-026"
  },
  {
    "group": "03 聊天消息的整体外观",
    "selector": "#chat .mes .mesIDDisplay",
    "label": "消息楼层编号",
    "id": "target-027"
  },
  {
    "group": "03 聊天消息的整体外观",
    "selector": "#chat .mes.smallSysMes",
    "label": "小型系统消息",
    "id": "target-028"
  },
  {
    "group": "03 聊天消息的整体外观",
    "selector": "#chat .mes.selected",
    "label": "进入删除消息等操作时的选中状态",
    "id": "target-029"
  },
  {
    "group": "04 正文里的文字和排版",
    "selector": "#chat .mes_text p",
    "label": "正文段落",
    "id": "target-030"
  },
  {
    "group": "04 正文里的文字和排版",
    "selector": "#chat .mes_text strong",
    "label": "加粗文字",
    "id": "target-031"
  },
  {
    "group": "04 正文里的文字和排版",
    "selector": "#chat .mes_text em",
    "label": "斜体文字",
    "id": "target-032"
  },
  {
    "group": "04 正文里的文字和排版",
    "selector": "#chat .mes_text q",
    "label": "被 q 标签包裹的对话引文",
    "id": "target-033"
  },
  {
    "group": "04 正文里的文字和排版",
    "selector": "#chat .mes_text blockquote",
    "label": "Markdown 引用块",
    "id": "target-034"
  },
  {
    "group": "04 正文里的文字和排版",
    "selector": "#chat .mes_text a",
    "label": "超链接",
    "id": "target-035"
  },
  {
    "group": "04 正文里的文字和排版",
    "selector": "#chat .mes_text ul",
    "label": "无序列表",
    "id": "target-036"
  },
  {
    "group": "04 正文里的文字和排版",
    "selector": "#chat .mes_text ol",
    "label": "有序列表",
    "id": "target-037"
  },
  {
    "group": "04 正文里的文字和排版",
    "selector": "#chat .mes_text li",
    "label": "列表中的一项",
    "id": "target-038"
  },
  {
    "group": "04 正文里的文字和排版",
    "selector": "#chat .mes_text hr",
    "label": "分隔线",
    "id": "target-039"
  },
  {
    "group": "04 正文里的文字和排版",
    "selector": "#chat .mes_text code",
    "label": "代码文字 行内代码也会命中",
    "id": "target-040"
  },
  {
    "group": "04 正文里的文字和排版",
    "selector": "#chat .mes_text pre",
    "label": "整块代码的外层",
    "id": "target-041"
  },
  {
    "group": "04 正文里的文字和排版",
    "selector": "#chat .mes_text pre code",
    "label": "代码块里的代码",
    "id": "target-042"
  },
  {
    "group": "04 正文里的文字和排版",
    "selector": "#chat .mes_text table",
    "label": "正文中的表格",
    "id": "target-043"
  },
  {
    "group": "04 正文里的文字和排版",
    "selector": "#chat .mes_text th",
    "label": "表格表头单元格",
    "id": "target-044"
  },
  {
    "group": "04 正文里的文字和排版",
    "selector": "#chat .mes_text td",
    "label": "表格普通单元格",
    "id": "target-045"
  },
  {
    "group": "04 正文里的文字和排版",
    "selector": "#chat .mes_text img",
    "label": "正文插入的图片",
    "id": "target-046"
  },
  {
    "group": "05 消息头像和头像大图",
    "selector": "#chat .mes .avatar",
    "label": "消息头像容器",
    "id": "target-047"
  },
  {
    "group": "05 消息头像和头像大图",
    "selector": "#chat .mes .avatar img",
    "label": "消息头像图片本身",
    "id": "target-048"
  },
  {
    "group": "05 消息头像和头像大图",
    "selector": "#chat .mes[is_user=\"true\"] .avatar img",
    "label": "只改用户消息头像",
    "id": "target-049"
  },
  {
    "group": "05 消息头像和头像大图",
    "selector": "#chat .mes[is_user=\"false\"] .avatar img",
    "label": "只改非用户消息头像",
    "id": "target-050"
  },
  {
    "group": "05 消息头像和头像大图",
    "selector": ".zoomed_avatar",
    "label": "头像放大后的容器",
    "id": "target-051"
  },
  {
    "group": "05 消息头像和头像大图",
    "selector": "#closeZoom",
    "label": "关闭头像放大图的按钮",
    "id": "target-052"
  },
  {
    "group": "06 消息操作和回复切换",
    "selector": "#chat .mes .mes_buttons",
    "label": "消息操作按钮组",
    "id": "target-053"
  },
  {
    "group": "06 消息操作和回复切换",
    "selector": "#chat .mes .mes_edit",
    "label": "编辑消息按钮",
    "id": "target-054"
  },
  {
    "group": "06 消息操作和回复切换",
    "selector": "#chat .mes .mes_edit_done",
    "label": "完成消息编辑",
    "id": "target-055"
  },
  {
    "group": "06 消息操作和回复切换",
    "selector": "#chat .mes .mes_edit_cancel",
    "label": "取消消息编辑",
    "id": "target-056"
  },
  {
    "group": "06 消息操作和回复切换",
    "selector": "#chat .mes .edit_textarea",
    "label": "消息编辑输入框",
    "id": "target-057"
  },
  {
    "group": "06 消息操作和回复切换",
    "selector": "#chat .mes .swipe_left",
    "label": "上一条候选回复",
    "id": "target-058"
  },
  {
    "group": "06 消息操作和回复切换",
    "selector": "#chat .mes .swipe_right",
    "label": "下一条候选回复",
    "id": "target-059"
  },
  {
    "group": "06 消息操作和回复切换",
    "selector": "#chat .mes .swipes-counter",
    "label": "候选回复计数",
    "id": "target-060"
  },
  {
    "group": "07 思考区域",
    "selector": ".mes_reasoning_details",
    "label": "一整块思考区域",
    "id": "target-061"
  },
  {
    "group": "07 思考区域",
    "selector": ".mes_reasoning_header",
    "label": "思考标题栏",
    "id": "target-062"
  },
  {
    "group": "07 思考区域",
    "selector": ".mes_reasoning",
    "label": "思考正文",
    "id": "target-063"
  },
  {
    "group": "07 思考区域",
    "selector": ".mes_reasoning_summary",
    "label": "思考摘要区域",
    "id": "target-064"
  },
  {
    "group": "07 思考区域",
    "selector": ".mes_reasoning_arrow",
    "label": "思考展开与收起箭头",
    "id": "target-065"
  },
  {
    "group": "08 输入栏和底部菜单",
    "selector": "#form_sheld",
    "label": "输入区外层",
    "id": "target-066"
  },
  {
    "group": "08 输入栏和底部菜单",
    "selector": "#send_form",
    "label": "输入栏整条表单（输入框 + 左右按钮）",
    "id": "target-067"
  },
  {
    "group": "08 输入栏和底部菜单",
    "selector": "#nonQRFormItems",
    "label": "输入栏普通控件的容器",
    "id": "target-068"
  },
  {
    "group": "08 输入栏和底部菜单",
    "selector": "#send_textarea",
    "label": "消息输入框",
    "id": "target-069"
  },
  {
    "group": "08 输入栏和底部菜单",
    "selector": "#leftSendForm",
    "label": "输入栏左边的按钮区域",
    "id": "target-070"
  },
  {
    "group": "08 输入栏和底部菜单",
    "selector": "#rightSendForm",
    "label": "输入栏右边的按钮区域",
    "id": "target-071"
  },
  {
    "group": "08 输入栏和底部菜单",
    "selector": "#send_but",
    "label": "发送按钮",
    "id": "target-072"
  },
  {
    "group": "08 输入栏和底部菜单",
    "selector": "#mes_stop",
    "label": "停止生成按钮",
    "id": "target-073"
  },
  {
    "group": "08 输入栏和底部菜单",
    "selector": "#mes_continue",
    "label": "继续生成按钮",
    "id": "target-074"
  },
  {
    "group": "08 输入栏和底部菜单",
    "selector": "#mes_impersonate",
    "label": "让 AI 代写用户消息的按钮",
    "id": "target-075"
  },
  {
    "group": "08 输入栏和底部菜单",
    "selector": "#options_button",
    "label": "打开输入栏菜单",
    "id": "target-076"
  },
  {
    "group": "08 输入栏和底部菜单",
    "selector": "#options",
    "label": "打开后的输入栏菜单",
    "id": "target-077"
  },
  {
    "group": "08 输入栏和底部菜单",
    "selector": ".options-content",
    "label": "菜单内容容器",
    "id": "target-078"
  },
  {
    "group": "08 输入栏和底部菜单",
    "selector": "#option_start_new_chat",
    "label": "开始新聊天菜单项",
    "id": "target-079"
  },
  {
    "group": "08 输入栏和底部菜单",
    "selector": "#option_select_chat",
    "label": "管理聊天文件菜单项",
    "id": "target-080"
  },
  {
    "group": "08 输入栏和底部菜单",
    "selector": "#option_regenerate",
    "label": "重新生成菜单项",
    "id": "target-081"
  },
  {
    "group": "08 输入栏和底部菜单",
    "selector": "#option_delete_mes",
    "label": "删除消息菜单项",
    "id": "target-082"
  },
  {
    "group": "09 消息附件和媒体",
    "selector": "#file_form",
    "label": "发送前的附件表单",
    "id": "target-083"
  },
  {
    "group": "09 消息附件和媒体",
    "selector": ".file_attached",
    "label": "发送前的附件条",
    "id": "target-084"
  },
  {
    "group": "09 消息附件和媒体",
    "selector": ".file_name",
    "label": "附件文件名",
    "id": "target-085"
  },
  {
    "group": "09 消息附件和媒体",
    "selector": ".file_size",
    "label": "附件大小",
    "id": "target-086"
  },
  {
    "group": "09 消息附件和媒体",
    "selector": "#file_form_reset",
    "label": "移除待发送附件按钮",
    "id": "target-087"
  },
  {
    "group": "09 消息附件和媒体",
    "selector": ".mes_file_container",
    "label": "消息中的文件附件容器",
    "id": "target-088"
  },
  {
    "group": "09 消息附件和媒体",
    "selector": ".mes_img_container",
    "label": "消息中的图片容器",
    "id": "target-089"
  },
  {
    "group": "09 消息附件和媒体",
    "selector": ".mes_video_container",
    "label": "消息中的视频容器",
    "id": "target-090"
  },
  {
    "group": "09 消息附件和媒体",
    "selector": ".mes_audio_container",
    "label": "消息中的音频容器",
    "id": "target-091"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#rightNavHolder",
    "label": "顶栏角色管理模块",
    "id": "target-092"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#rightNavDrawerIcon",
    "label": "角色管理入口图标",
    "id": "target-093"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#right-nav-panel",
    "label": "整个角色管理面板",
    "id": "target-094"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#rm_characters_block",
    "label": "角色列表页面",
    "id": "target-095"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#charListFixedTop",
    "label": "角色列表顶部固定区域",
    "id": "target-096"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#form_character_search_form",
    "label": "角色搜索表单",
    "id": "target-097"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#rm_print_characters_pagination",
    "label": "角色列表分页",
    "id": "target-098"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#rm_print_characters_block",
    "label": "角色与群聊列表容器",
    "id": "target-099"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#rm_print_characters_block .character_select",
    "label": "单张角色卡",
    "id": "target-100"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#rm_print_characters_block .character_select .avatar",
    "label": "角色卡头像容器",
    "id": "target-101"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#rm_print_characters_block .character_select .avatar img",
    "label": "角色卡头像图片",
    "id": "target-102"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#rm_print_characters_block .character_select .ch_name",
    "label": "角色卡名字",
    "id": "target-103"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#rm_print_characters_block .character_select .ch_description",
    "label": "角色卡描述",
    "id": "target-104"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#rm_print_characters_block .character_select .ch_additional_info",
    "label": "角色卡附加信息",
    "id": "target-105"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#rm_print_characters_block .character_select.is_fav",
    "label": "已收藏的角色卡",
    "id": "target-106"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#rm_print_characters_block .group_select",
    "label": "列表里的一个群聊",
    "id": "target-107"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#character_context_menu",
    "label": "角色卡的右键菜单",
    "id": "target-108"
  },
  {
    "group": "10 角色管理入口和列表",
    "selector": "#HotSwapWrapper",
    "label": "角色快速切换区域",
    "id": "target-109"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#rm_ch_create_block",
    "label": "角色创建与编辑区域",
    "id": "target-110"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#avatar-and-name-block",
    "label": "头像和名字区域",
    "id": "target-111"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#avatar_div",
    "label": "角色头像与控制区域",
    "id": "target-112"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#character_name_pole",
    "label": "角色名字输入框",
    "id": "target-113"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#description_textarea",
    "label": "角色描述输入框",
    "id": "target-114"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#firstmessage_textarea",
    "label": "第一条消息或开场白输入框",
    "id": "target-115"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#creator_notes_textarea",
    "label": "创作者备注输入框",
    "id": "target-116"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#personality_textarea",
    "label": "性格摘要输入框",
    "id": "target-117"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#scenario_pole",
    "label": "场景输入框",
    "id": "target-118"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#mes_example_textarea",
    "label": "对话示例输入框",
    "id": "target-119"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#system_prompt_textarea",
    "label": "角色系统提示词输入框",
    "id": "target-120"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#post_history_instructions_textarea",
    "label": "历史后指令输入框",
    "id": "target-121"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#character_popup",
    "label": "角色高级定义区域",
    "id": "target-122"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#favorite_button",
    "label": "收藏角色按钮",
    "id": "target-123"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#advanced_div",
    "label": "打开高级定义的按钮",
    "id": "target-124"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#world_button",
    "label": "角色关联世界书按钮",
    "id": "target-125"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#export_button",
    "label": "导出角色按钮",
    "id": "target-126"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#dupe_button",
    "label": "复制角色按钮",
    "id": "target-127"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#delete_button",
    "label": "删除角色按钮",
    "id": "target-128"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#rm_button_create",
    "label": "创建新角色按钮",
    "id": "target-129"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#character_import_button",
    "label": "导入角色按钮",
    "id": "target-130"
  },
  {
    "group": "11 角色创建和编辑",
    "selector": "#external_import_button",
    "label": "从外部链接导入按钮",
    "id": "target-131"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#persona-management-button",
    "label": "顶栏用户人设管理模块",
    "id": "target-132"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#PersonaManagement",
    "label": "整个人设面板 注意大写字母",
    "id": "target-133"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#persona-management-block",
    "label": "人设管理内容区",
    "id": "target-134"
  },
  {
    "group": "12 用户人设列表",
    "selector": ".persona_management_left_column",
    "label": "人设列表所在列",
    "id": "target-135"
  },
  {
    "group": "12 用户人设列表",
    "selector": ".persona_management_right_column",
    "label": "人设编辑所在列",
    "id": "target-136"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#user_avatar_block",
    "label": "人设列表",
    "id": "target-137"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#user_avatar_block .avatar-container",
    "label": "单个人设条目",
    "id": "target-138"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#user_avatar_block .avatar-container .avatar",
    "label": "人设头像容器",
    "id": "target-139"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#user_avatar_block .avatar-container .avatar img",
    "label": "人设头像图片",
    "id": "target-140"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#user_avatar_block .avatar-container .ch_name",
    "label": "人设名字",
    "id": "target-141"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#user_avatar_block .avatar-container .ch_description",
    "label": "人设描述",
    "id": "target-142"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#user_avatar_block .avatar-container .ch_additional_info",
    "label": "人设头衔或附加信息",
    "id": "target-143"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#user_avatar_block .avatar-container.selected",
    "label": "当前选中的人设条目",
    "id": "target-144"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#user_avatar_block .avatar-container.selected .avatar img",
    "label": "当前选中的人设头像",
    "id": "target-145"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#user_avatar_block .avatar-container.selected .ch_name",
    "label": "当前选中的人设名字",
    "id": "target-146"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#user_avatar_block .avatar-container:not(.selected)",
    "label": "未选中的人设条目",
    "id": "target-147"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#user_avatar_block .avatar-container.default_persona",
    "label": "默认人设 不一定是当前选中的",
    "id": "target-148"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#user_avatar_block .avatar-container.locked_to_chat",
    "label": "锁定到当前聊天的人设",
    "id": "target-149"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#user_avatar_block .avatar-container.locked_to_character",
    "label": "锁定到当前角色的人设",
    "id": "target-150"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#user_avatar_block.gridView",
    "label": "网格显示的人设列表",
    "id": "target-151"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#persona_search_bar",
    "label": "人设搜索框",
    "id": "target-152"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#persona_sort_order",
    "label": "人设排序下拉框",
    "id": "target-153"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#persona_grid_toggle",
    "label": "人设网格切换按钮",
    "id": "target-154"
  },
  {
    "group": "12 用户人设列表",
    "selector": "#persona_pagination_container",
    "label": "人设分页",
    "id": "target-155"
  },
  {
    "group": "13 用户人设编辑和关联",
    "selector": "#your_name",
    "label": "当前人设的名字标题",
    "id": "target-156"
  },
  {
    "group": "13 用户人设编辑和关联",
    "selector": "#persona_controls",
    "label": "当前人设操作区",
    "id": "target-157"
  },
  {
    "group": "13 用户人设编辑和关联",
    "selector": "#persona_description",
    "label": "人设描述输入框",
    "id": "target-158"
  },
  {
    "group": "13 用户人设编辑和关联",
    "selector": "#persona_description_position",
    "label": "人设描述插入位置下拉框",
    "id": "target-159"
  },
  {
    "group": "13 用户人设编辑和关联",
    "selector": "#persona_depth_value",
    "label": "人设描述插入深度输入框",
    "id": "target-160"
  },
  {
    "group": "13 用户人设编辑和关联",
    "selector": "#persona_rename_button",
    "label": "重命名按钮",
    "id": "target-161"
  },
  {
    "group": "13 用户人设编辑和关联",
    "selector": "#sync_name_button",
    "label": "把名字同步到消息中的按钮",
    "id": "target-162"
  },
  {
    "group": "13 用户人设编辑和关联",
    "selector": "#persona_set_image_button",
    "label": "更换人设图片按钮",
    "id": "target-163"
  },
  {
    "group": "13 用户人设编辑和关联",
    "selector": "#persona_duplicate_button",
    "label": "复制人设按钮",
    "id": "target-164"
  },
  {
    "group": "13 用户人设编辑和关联",
    "selector": "#persona_delete_button",
    "label": "删除人设按钮",
    "id": "target-165"
  },
  {
    "group": "13 用户人设编辑和关联",
    "selector": "#persona_lore_button",
    "label": "人设关联世界书按钮",
    "id": "target-166"
  },
  {
    "group": "13 用户人设编辑和关联",
    "selector": "#lock_persona_default",
    "label": "设为默认人设按钮",
    "id": "target-167"
  },
  {
    "group": "13 用户人设编辑和关联",
    "selector": "#lock_persona_to_char",
    "label": "锁定到角色按钮",
    "id": "target-168"
  },
  {
    "group": "13 用户人设编辑和关联",
    "selector": "#lock_user_name",
    "label": "锁定到当前聊天按钮",
    "id": "target-169"
  },
  {
    "group": "13 用户人设编辑和关联",
    "selector": "#persona_connections_list",
    "label": "人设关联列表",
    "id": "target-170"
  },
  {
    "group": "13 用户人设编辑和关联",
    "selector": "#personas_backup",
    "label": "备份人设按钮",
    "id": "target-171"
  },
  {
    "group": "13 用户人设编辑和关联",
    "selector": "#personas_restore",
    "label": "恢复人设按钮",
    "id": "target-172"
  },
  {
    "group": "14 群聊设置和成员",
    "selector": "#rm_group_chats_block",
    "label": "群聊编辑面板",
    "id": "target-173"
  },
  {
    "group": "14 群聊设置和成员",
    "selector": "#rm_group_chat_name",
    "label": "群聊名字输入框",
    "id": "target-174"
  },
  {
    "group": "14 群聊设置和成员",
    "selector": "#group_avatar_preview",
    "label": "群头像预览",
    "id": "target-175"
  },
  {
    "group": "14 群聊设置和成员",
    "selector": "#rm_group_top_bar",
    "label": "群聊编辑顶部信息区域",
    "id": "target-176"
  },
  {
    "group": "14 群聊设置和成员",
    "selector": "#rm_group_buttons",
    "label": "群聊编辑按钮区域",
    "id": "target-177"
  },
  {
    "group": "14 群聊设置和成员",
    "selector": "#currentGroupMembers",
    "label": "当前群成员区域",
    "id": "target-178"
  },
  {
    "group": "14 群聊设置和成员",
    "selector": "#rm_group_members",
    "label": "当前成员列表",
    "id": "target-179"
  },
  {
    "group": "14 群聊设置和成员",
    "selector": "#rm_group_members_pagination",
    "label": "当前成员分页",
    "id": "target-180"
  },
  {
    "group": "14 群聊设置和成员",
    "selector": "#unaddedCharList",
    "label": "待添加角色区域",
    "id": "target-181"
  },
  {
    "group": "14 群聊设置和成员",
    "selector": "#rm_group_add_members",
    "label": "可添加角色的列表",
    "id": "target-182"
  },
  {
    "group": "14 群聊设置和成员",
    "selector": "#rm_group_add_members_pagination",
    "label": "可添加角色列表分页",
    "id": "target-183"
  },
  {
    "group": "14 群聊设置和成员",
    "selector": "#rm_button_group_chats",
    "label": "新建群聊按钮",
    "id": "target-184"
  },
  {
    "group": "14 群聊设置和成员",
    "selector": "#rm_group_delete",
    "label": "删除群聊按钮",
    "id": "target-185"
  },
  {
    "group": "14 群聊设置和成员",
    "selector": "#rm_group_submit",
    "label": "创建群聊按钮",
    "id": "target-186"
  },
  {
    "group": "14 群聊设置和成员",
    "selector": "#groupTagList",
    "label": "群聊标签列表",
    "id": "target-187"
  },
  {
    "group": "15 标签和标签管理",
    "selector": ".tags",
    "label": "标签列表容器",
    "id": "target-188"
  },
  {
    "group": "15 标签和标签管理",
    "selector": ".tags_inline",
    "label": "行内显示的标签列表",
    "id": "target-189"
  },
  {
    "group": "15 标签和标签管理",
    "selector": ".tag",
    "label": "单个标签",
    "id": "target-190"
  },
  {
    "group": "15 标签和标签管理",
    "selector": ".tag_name",
    "label": "标签名字",
    "id": "target-191"
  },
  {
    "group": "15 标签和标签管理",
    "selector": ".tag_remove",
    "label": "移除标签的小按钮",
    "id": "target-192"
  },
  {
    "group": "15 标签和标签管理",
    "selector": "#tagList",
    "label": "当前角色的标签列表",
    "id": "target-193"
  },
  {
    "group": "15 标签和标签管理",
    "selector": "#tags_div",
    "label": "角色标签区域",
    "id": "target-194"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#WI-SP-button",
    "label": "顶栏世界书模块",
    "id": "target-195"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#WIDrawerIcon",
    "label": "世界书入口图标",
    "id": "target-196"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#WorldInfo",
    "label": "整个世界书面板",
    "id": "target-197"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#wi-holder",
    "label": "世界书内容外层",
    "id": "target-198"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#wiTopBlock",
    "label": "世界书顶部区域",
    "id": "target-199"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#wiActivationSettings",
    "label": "激活设置区域",
    "id": "target-200"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#world_info",
    "label": "启用世界书的选择控件",
    "id": "target-201"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#world_popup",
    "label": "世界书编辑区域",
    "id": "target-202"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#world_editor_select",
    "label": "正在编辑的世界书选择框",
    "id": "target-203"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#world_popup_entries_list",
    "label": "条目列表",
    "id": "target-204"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": ".world_entry",
    "label": "一条世界书条目",
    "id": "target-205"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": ".world_entry .inline-drawer-header",
    "label": "一条条目的折叠标题",
    "id": "target-206"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": ".world_entry .inline-drawer-content",
    "label": "一条条目的展开内容",
    "id": "target-207"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": ".world_entry .text_pole",
    "label": "条目里的通用输入框",
    "id": "target-208"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#world_info_search",
    "label": "条目搜索框",
    "id": "target-209"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#world_info_sort_order",
    "label": "条目排序下拉框",
    "id": "target-210"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#world_info_pagination",
    "label": "世界书分页",
    "id": "target-211"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#world_create_button",
    "label": "新建世界书按钮",
    "id": "target-212"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#world_import_button",
    "label": "导入世界书按钮",
    "id": "target-213"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#world_popup_export",
    "label": "导出世界书按钮",
    "id": "target-214"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#world_popup_new",
    "label": "新建条目按钮",
    "id": "target-215"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#OpenAllWIEntries",
    "label": "展开全部条目按钮",
    "id": "target-216"
  },
  {
    "group": "16 世界书面板和条目",
    "selector": "#CloseAllWIEntries",
    "label": "收起全部条目按钮",
    "id": "target-217"
  },
  {
    "group": "17 AI 参数和预设",
    "selector": "#ai-config-button",
    "label": "顶栏 AI 参数模块",
    "id": "target-218"
  },
  {
    "group": "17 AI 参数和预设",
    "selector": "#leftNavDrawerIcon",
    "label": "AI 参数入口图标",
    "id": "target-219"
  },
  {
    "group": "17 AI 参数和预设",
    "selector": "#left-nav-panel",
    "label": "AI 参数面板",
    "id": "target-220"
  },
  {
    "group": "17 AI 参数和预设",
    "selector": "#ai_response_configuration",
    "label": "回复配置内容",
    "id": "target-221"
  },
  {
    "group": "17 AI 参数和预设",
    "selector": "#respective-presets-block",
    "label": "不同 API 的预设区域",
    "id": "target-222"
  },
  {
    "group": "17 AI 参数和预设",
    "selector": "#common-gen-settings-block",
    "label": "通用生成参数区域",
    "id": "target-223"
  },
  {
    "group": "17 AI 参数和预设",
    "selector": "#amount_gen_block",
    "label": "回复长度设置区域",
    "id": "target-224"
  },
  {
    "group": "17 AI 参数和预设",
    "selector": "#max_context_block",
    "label": "上下文长度设置区域",
    "id": "target-225"
  },
  {
    "group": "17 AI 参数和预设",
    "selector": "#settings_preset_openai",
    "label": "聊天补全预设下拉框",
    "id": "target-226"
  },
  {
    "group": "17 AI 参数和预设",
    "selector": "#settings_preset",
    "label": "Kobold 预设下拉框",
    "id": "target-227"
  },
  {
    "group": "17 AI 参数和预设",
    "selector": "#settings_preset_novel",
    "label": "NovelAI 预设下拉框",
    "id": "target-228"
  },
  {
    "group": "17 AI 参数和预设",
    "selector": "#settings_preset_textgenerationwebui",
    "label": "文本生成预设下拉框",
    "id": "target-229"
  },
  {
    "group": "17 AI 参数和预设",
    "selector": ".range-block",
    "label": "参数控件区域",
    "id": "target-230"
  },
  {
    "group": "17 AI 参数和预设",
    "selector": ".range-block-range-and-counter",
    "label": "滑条与数字框组合",
    "id": "target-231"
  },
  {
    "group": "17 AI 参数和预设",
    "selector": ".neo-range-slider",
    "label": "滑动条样式类",
    "id": "target-232"
  },
  {
    "group": "17 AI 参数和预设",
    "selector": ".neo-range-input",
    "label": "滑条旁数字输入框样式类",
    "id": "target-233"
  },
  {
    "group": "18 提示词管理器",
    "selector": "#completion_prompt_manager",
    "label": "提示词管理器主体",
    "id": "target-234"
  },
  {
    "group": "18 提示词管理器",
    "selector": "#completion_prompt_manager_popup",
    "label": "提示词编辑或查看窗口",
    "id": "target-235"
  },
  {
    "group": "18 提示词管理器",
    "selector": "#completion_prompt_manager_popup_edit",
    "label": "提示词编辑内容区域",
    "id": "target-236"
  },
  {
    "group": "18 提示词管理器",
    "selector": "#completion_prompt_manager_popup_inspect",
    "label": "提示词查看内容区域",
    "id": "target-237"
  },
  {
    "group": "18 提示词管理器",
    "selector": "#completion_prompt_manager_popup_entry_form_prompt",
    "label": "提示词正文编辑框",
    "id": "target-238"
  },
  {
    "group": "18 提示词管理器",
    "selector": ".completion_prompt_manager_popup_entry_form_control",
    "label": "编辑窗口的一组控件",
    "id": "target-239"
  },
  {
    "group": "19 API 连接和模型",
    "selector": "#sys-settings-button",
    "label": "顶栏 API 连接模块",
    "id": "target-240"
  },
  {
    "group": "19 API 连接和模型",
    "selector": "#API-status-top",
    "label": "API 连接入口图标",
    "id": "target-241"
  },
  {
    "group": "19 API 连接和模型",
    "selector": "#rm_api_block",
    "label": "API 连接面板",
    "id": "target-242"
  },
  {
    "group": "19 API 连接和模型",
    "selector": "#main_api",
    "label": "主 API 类型选择框",
    "id": "target-243"
  },
  {
    "group": "19 API 连接和模型",
    "selector": "#main-API-selector-block",
    "label": "主 API 选择区域",
    "id": "target-244"
  },
  {
    "group": "19 API 连接和模型",
    "selector": "#openai_api",
    "label": "聊天补全 API 配置区域",
    "id": "target-245"
  },
  {
    "group": "19 API 连接和模型",
    "selector": "#chat_completion_source",
    "label": "聊天补全服务来源选择框",
    "id": "target-246"
  },
  {
    "group": "19 API 连接和模型",
    "selector": "#textgenerationwebui_api",
    "label": "文本生成 API 配置区域",
    "id": "target-247"
  },
  {
    "group": "19 API 连接和模型",
    "selector": ".api_button",
    "label": "连接按钮通用类",
    "id": "target-248"
  },
  {
    "group": "19 API 连接和模型",
    "selector": "#api_button_openai",
    "label": "聊天补全连接按钮",
    "id": "target-249"
  },
  {
    "group": "19 API 连接和模型",
    "selector": "#test_api_button",
    "label": "测试连接按钮",
    "id": "target-250"
  },
  {
    "group": "19 API 连接和模型",
    "selector": "#customize_additional_parameters",
    "label": "自定义附加参数按钮",
    "id": "target-251"
  },
  {
    "group": "20 高级格式和系统提示词",
    "selector": "#advanced-formatting-button",
    "label": "顶栏高级格式模块",
    "id": "target-252"
  },
  {
    "group": "20 高级格式和系统提示词",
    "selector": "#AdvancedFormatting",
    "label": "整个高级格式面板",
    "id": "target-253"
  },
  {
    "group": "20 高级格式和系统提示词",
    "selector": "#ContextSettings",
    "label": "上下文模板设置区域",
    "id": "target-254"
  },
  {
    "group": "20 高级格式和系统提示词",
    "selector": "#context_story_string",
    "label": "故事字符串输入框",
    "id": "target-255"
  },
  {
    "group": "20 高级格式和系统提示词",
    "selector": "#InstructSettingsColumn",
    "label": "指令模板设置列",
    "id": "target-256"
  },
  {
    "group": "20 高级格式和系统提示词",
    "selector": "#instructSettingsBlock",
    "label": "指令模板设置区域",
    "id": "target-257"
  },
  {
    "group": "20 高级格式和系统提示词",
    "selector": "#instruct_input_sequence",
    "label": "用户消息前缀输入框",
    "id": "target-258"
  },
  {
    "group": "20 高级格式和系统提示词",
    "selector": "#instruct_output_sequence",
    "label": "助手消息前缀输入框",
    "id": "target-259"
  },
  {
    "group": "20 高级格式和系统提示词",
    "selector": "#SystemPromptColumn",
    "label": "系统提示词设置列",
    "id": "target-260"
  },
  {
    "group": "20 高级格式和系统提示词",
    "selector": "#SystemPromptBlock",
    "label": "系统提示词设置区域",
    "id": "target-261"
  },
  {
    "group": "20 高级格式和系统提示词",
    "selector": "#sysprompt_content",
    "label": "系统提示词内容框",
    "id": "target-262"
  },
  {
    "group": "20 高级格式和系统提示词",
    "selector": "#sysprompt_post_history",
    "label": "历史后指令内容框",
    "id": "target-263"
  },
  {
    "group": "20 高级格式和系统提示词",
    "selector": "#custom_stopping_strings",
    "label": "自定义停止字符串输入框",
    "id": "target-264"
  },
  {
    "group": "20 高级格式和系统提示词",
    "selector": "#reasoning_prefix",
    "label": "思考前缀输入框",
    "id": "target-265"
  },
  {
    "group": "20 高级格式和系统提示词",
    "selector": "#reasoning_suffix",
    "label": "思考后缀输入框",
    "id": "target-266"
  },
  {
    "group": "21 用户设置和主题管理",
    "selector": "#user-settings-button",
    "label": "顶栏用户设置模块",
    "id": "target-267"
  },
  {
    "group": "21 用户设置和主题管理",
    "selector": "#user-settings-block",
    "label": "整个用户设置面板",
    "id": "target-268"
  },
  {
    "group": "21 用户设置和主题管理",
    "selector": "#user-settings-block-content",
    "label": "设置面板内容",
    "id": "target-269"
  },
  {
    "group": "21 用户设置和主题管理",
    "selector": "#UI-Theme-Block",
    "label": "主题设置区域",
    "id": "target-270"
  },
  {
    "group": "21 用户设置和主题管理",
    "selector": "#UI-presets-block",
    "label": "主题预设区域",
    "id": "target-271"
  },
  {
    "group": "21 用户设置和主题管理",
    "selector": "#themes",
    "label": "主题选择下拉框",
    "id": "target-272"
  },
  {
    "group": "21 用户设置和主题管理",
    "selector": "#color-picker-block",
    "label": "颜色选择控件区域",
    "id": "target-273"
  },
  {
    "group": "21 用户设置和主题管理",
    "selector": "#UI-Customization",
    "label": "界面自定义区域",
    "id": "target-274"
  },
  {
    "group": "21 用户设置和主题管理",
    "selector": "#CustomCSS-block",
    "label": "自定义 CSS 所在区域",
    "id": "target-275"
  },
  {
    "group": "21 用户设置和主题管理",
    "selector": "#customCSS",
    "label": "自定义 CSS 编辑框",
    "id": "target-276"
  },
  {
    "group": "21 用户设置和主题管理",
    "selector": "#ui_preset_import_button",
    "label": "导入主题按钮",
    "id": "target-277"
  },
  {
    "group": "21 用户设置和主题管理",
    "selector": "#ui_preset_export_button",
    "label": "导出主题按钮",
    "id": "target-278"
  },
  {
    "group": "21 用户设置和主题管理",
    "selector": "#ui-preset-update-button",
    "label": "更新当前主题按钮",
    "id": "target-279"
  },
  {
    "group": "21 用户设置和主题管理",
    "selector": "#ui-preset-save-button",
    "label": "另存主题按钮",
    "id": "target-280"
  },
  {
    "group": "21 用户设置和主题管理",
    "selector": "#power-user-options-block",
    "label": "高级用户选项区域",
    "id": "target-281"
  },
  {
    "group": "21 用户设置和主题管理",
    "selector": "#settingsSearch",
    "label": "设置搜索框",
    "id": "target-282"
  },
  {
    "group": "22 背景管理和文件夹",
    "selector": "#backgrounds-button",
    "label": "顶栏背景管理模块",
    "id": "target-283"
  },
  {
    "group": "22 背景管理和文件夹",
    "selector": "#Backgrounds",
    "label": "整个背景管理面板",
    "id": "target-284"
  },
  {
    "group": "22 背景管理和文件夹",
    "selector": "#bg-header-fixed",
    "label": "背景管理顶部区域",
    "id": "target-285"
  },
  {
    "group": "22 背景管理和文件夹",
    "selector": "#bg_global_tab",
    "label": "全局背景页",
    "id": "target-286"
  },
  {
    "group": "22 背景管理和文件夹",
    "selector": "#bg_chat_tab",
    "label": "当前聊天背景页",
    "id": "target-287"
  },
  {
    "group": "22 背景管理和文件夹",
    "selector": "#bg_menu_content",
    "label": "全局背景列表",
    "id": "target-288"
  },
  {
    "group": "22 背景管理和文件夹",
    "selector": "#bg_custom_content",
    "label": "聊天自定义背景列表",
    "id": "target-289"
  },
  {
    "group": "22 背景管理和文件夹",
    "selector": "#bg_folder_grid",
    "label": "背景文件夹网格",
    "id": "target-290"
  },
  {
    "group": "22 背景管理和文件夹",
    "selector": "#bg_folder_breadcrumb",
    "label": "文件夹导航路径",
    "id": "target-291"
  },
  {
    "group": "22 背景管理和文件夹",
    "selector": ".bg_list",
    "label": "背景列表通用类",
    "id": "target-292"
  },
  {
    "group": "22 背景管理和文件夹",
    "selector": ".bg_example",
    "label": "单张背景缩略图",
    "id": "target-293"
  },
  {
    "group": "22 背景管理和文件夹",
    "selector": ".bg_example_img",
    "label": "背景缩略图图片区域",
    "id": "target-294"
  },
  {
    "group": "23 历史聊天和聊天文件",
    "selector": "#select_chat_popup",
    "label": "聊天文件管理窗口",
    "id": "target-295"
  },
  {
    "group": "23 历史聊天和聊天文件",
    "selector": "#select_chat_div",
    "label": "聊天文件列表",
    "id": "target-296"
  },
  {
    "group": "23 历史聊天和聊天文件",
    "selector": "#select_chat_import",
    "label": "导入聊天区域",
    "id": "target-297"
  },
  {
    "group": "23 历史聊天和聊天文件",
    "selector": "#chat_import_button",
    "label": "导入聊天按钮",
    "id": "target-298"
  },
  {
    "group": "23 历史聊天和聊天文件",
    "selector": "#newChatFromManageScreenButton",
    "label": "从管理界面新建聊天按钮",
    "id": "target-299"
  },
  {
    "group": "23 历史聊天和聊天文件",
    "selector": ".select_chat_block",
    "label": "历史聊天记录块",
    "id": "target-300"
  },
  {
    "group": "23 历史聊天和聊天文件",
    "selector": "#select_chat_name_wrapper",
    "label": "聊天名字所在行",
    "id": "target-301"
  },
  {
    "group": "23 历史聊天和聊天文件",
    "selector": "#select_chat_cross",
    "label": "关闭聊天文件管理窗口按钮",
    "id": "target-302"
  },
  {
    "group": "24 作者注释 CFG 和概率窗口",
    "selector": "#floatingPrompt",
    "label": "作者注释浮动窗口",
    "id": "target-303"
  },
  {
    "group": "24 作者注释 CFG 和概率窗口",
    "selector": "#floatingPromptheader",
    "label": "作者注释拖动标题区域",
    "id": "target-304"
  },
  {
    "group": "24 作者注释 CFG 和概率窗口",
    "selector": "#extension_floating_prompt",
    "label": "当前聊天作者注释输入框",
    "id": "target-305"
  },
  {
    "group": "24 作者注释 CFG 和概率窗口",
    "selector": "#extension_floating_chara",
    "label": "角色作者注释输入框",
    "id": "target-306"
  },
  {
    "group": "24 作者注释 CFG 和概率窗口",
    "selector": "#extension_floating_default",
    "label": "默认作者注释输入框",
    "id": "target-307"
  },
  {
    "group": "24 作者注释 CFG 和概率窗口",
    "selector": "#cfgConfig",
    "label": "CFG 设置窗口",
    "id": "target-308"
  },
  {
    "group": "24 作者注释 CFG 和概率窗口",
    "selector": "#chat_cfg_container",
    "label": "当前聊天 CFG 设置区域",
    "id": "target-309"
  },
  {
    "group": "24 作者注释 CFG 和概率窗口",
    "selector": "#chara_cfg_container",
    "label": "角色 CFG 设置区域",
    "id": "target-310"
  },
  {
    "group": "24 作者注释 CFG 和概率窗口",
    "selector": "#global_cfg_container",
    "label": "全局 CFG 设置区域",
    "id": "target-311"
  },
  {
    "group": "24 作者注释 CFG 和概率窗口",
    "selector": "#logprobsViewer",
    "label": "token 概率查看窗口",
    "id": "target-312"
  },
  {
    "group": "24 作者注释 CFG 和概率窗口",
    "selector": "#logprobs_generation_output",
    "label": "生成 token 的展示区",
    "id": "target-313"
  },
  {
    "group": "24 作者注释 CFG 和概率窗口",
    "selector": "#logprobs_selected_top_logprobs",
    "label": "所选 token 候选概率列表",
    "id": "target-314"
  },
  {
    "group": "25 欢迎页和账号页面",
    "selector": ".welcomePanel",
    "label": "欢迎页面板",
    "id": "target-315"
  },
  {
    "group": "25 欢迎页和账号页面",
    "selector": ".welcomeHeader",
    "label": "欢迎页标题区域",
    "id": "target-316"
  },
  {
    "group": "25 欢迎页和账号页面",
    "selector": "#account_controls",
    "label": "用户设置里的账号操作区",
    "id": "target-317"
  },
  {
    "group": "25 欢迎页和账号页面",
    "selector": "#account_button",
    "label": "账户信息按钮",
    "id": "target-318"
  },
  {
    "group": "25 欢迎页和账号页面",
    "selector": "#admin_button",
    "label": "管理员按钮",
    "id": "target-319"
  },
  {
    "group": "25 欢迎页和账号页面",
    "selector": "#logout_button",
    "label": "退出登录按钮",
    "id": "target-320"
  },
  {
    "group": "26 所有面板通用控件",
    "selector": ".text_pole",
    "label": "通用文本输入框 也用于下拉框等控件",
    "id": "target-321"
  },
  {
    "group": "26 所有面板通用控件",
    "selector": ".textarea_compact",
    "label": "较紧凑的文本区域",
    "id": "target-322"
  },
  {
    "group": "26 所有面板通用控件",
    "selector": ".menu_button",
    "label": "通用按钮",
    "id": "target-323"
  },
  {
    "group": "26 所有面板通用控件",
    "selector": ".menu_button_icon",
    "label": "带图标的按钮样式",
    "id": "target-324"
  },
  {
    "group": "26 所有面板通用控件",
    "selector": ".right_menu_button",
    "label": "面板里的菜单按钮",
    "id": "target-325"
  },
  {
    "group": "26 所有面板通用控件",
    "selector": ".checkbox_label",
    "label": "复选框外层标签",
    "id": "target-326"
  },
  {
    "group": "26 所有面板通用控件",
    "selector": ".inline-drawer",
    "label": "一个内部折叠区",
    "id": "target-327"
  },
  {
    "group": "26 所有面板通用控件",
    "selector": ".inline-drawer-toggle",
    "label": "内部折叠开关",
    "id": "target-328"
  },
  {
    "group": "26 所有面板通用控件",
    "selector": ".inline-drawer-header",
    "label": "内部折叠标题栏",
    "id": "target-329"
  },
  {
    "group": "26 所有面板通用控件",
    "selector": ".inline-drawer-content",
    "label": "内部折叠展开内容",
    "id": "target-330"
  },
  {
    "group": "26 所有面板通用控件",
    "selector": ".standoutHeader",
    "label": "强调标题",
    "id": "target-331"
  },
  {
    "group": "26 所有面板通用控件",
    "selector": ".title_restorable",
    "label": "标题与恢复按钮所在行",
    "id": "target-332"
  },
  {
    "group": "26 所有面板通用控件",
    "selector": ".toggle-description",
    "label": "较小的说明文字",
    "id": "target-333"
  },
  {
    "group": "26 所有面板通用控件",
    "selector": ".text_muted",
    "label": "弱化显示的文字",
    "id": "target-334"
  },
  {
    "group": "26 所有面板通用控件",
    "selector": ".redWarningBG",
    "label": "警告背景样式",
    "id": "target-335"
  },
  {
    "group": "26 所有面板通用控件",
    "selector": ".red_button",
    "label": "强调危险操作的红色按钮",
    "id": "target-336"
  },
  {
    "group": "27 弹窗和旧版对话框",
    "selector": ".popup",
    "label": "新版弹窗外层",
    "id": "target-337"
  },
  {
    "group": "27 弹窗和旧版对话框",
    "selector": ".popup-body",
    "label": "弹窗主体",
    "id": "target-338"
  },
  {
    "group": "27 弹窗和旧版对话框",
    "selector": ".popup-content",
    "label": "弹窗内容",
    "id": "target-339"
  },
  {
    "group": "27 弹窗和旧版对话框",
    "selector": ".popup-header",
    "label": "弹窗标题",
    "id": "target-340"
  },
  {
    "group": "27 弹窗和旧版对话框",
    "selector": ".popup-input",
    "label": "弹窗输入框",
    "id": "target-341"
  },
  {
    "group": "27 弹窗和旧版对话框",
    "selector": ".popup-controls",
    "label": "弹窗按钮区",
    "id": "target-342"
  },
  {
    "group": "27 弹窗和旧版对话框",
    "selector": ".popup-button-ok",
    "label": "确认按钮",
    "id": "target-343"
  },
  {
    "group": "27 弹窗和旧版对话框",
    "selector": ".popup-button-cancel",
    "label": "取消按钮",
    "id": "target-344"
  },
  {
    "group": "27 弹窗和旧版对话框",
    "selector": ".popup-button-close",
    "label": "关闭按钮",
    "id": "target-345"
  },
  {
    "group": "27 弹窗和旧版对话框",
    "selector": "#shadow_popup",
    "label": "旧式弹窗遮罩",
    "id": "target-346"
  },
  {
    "group": "27 弹窗和旧版对话框",
    "selector": "#dialogue_popup",
    "label": "旧式对话框",
    "id": "target-347"
  },
  {
    "group": "27 弹窗和旧版对话框",
    "selector": "#dialogue_popup_text",
    "label": "旧式对话框文字",
    "id": "target-348"
  },
  {
    "group": "27 弹窗和旧版对话框",
    "selector": "#dialogue_popup_input",
    "label": "旧式对话框输入框",
    "id": "target-349"
  },
  {
    "group": "28 分页 下拉菜单 提示和滚动条",
    "selector": ".paginationjs",
    "label": "分页控件",
    "id": "target-350"
  },
  {
    "group": "28 分页 下拉菜单 提示和滚动条",
    "selector": ".paginationjs-pages",
    "label": "页码区域",
    "id": "target-351"
  },
  {
    "group": "28 分页 下拉菜单 提示和滚动条",
    "selector": ".select2-container",
    "label": "增强型选择器外层",
    "id": "target-352"
  },
  {
    "group": "28 分页 下拉菜单 提示和滚动条",
    "selector": ".select2-dropdown",
    "label": "增强型选择器展开列表",
    "id": "target-353"
  },
  {
    "group": "28 分页 下拉菜单 提示和滚动条",
    "selector": ".select2-results__option",
    "label": "下拉列表的一个选项",
    "id": "target-354"
  },
  {
    "group": "28 分页 下拉菜单 提示和滚动条",
    "selector": ".select2-results__option--highlighted",
    "label": "下拉列表中高亮的选项",
    "id": "target-355"
  },
  {
    "group": "28 分页 下拉菜单 提示和滚动条",
    "selector": "#toast-container",
    "label": "短暂消息提示的容器",
    "id": "target-356"
  },
  {
    "group": "28 分页 下拉菜单 提示和滚动条",
    "selector": ".toast-success",
    "label": "成功提示",
    "id": "target-357"
  },
  {
    "group": "28 分页 下拉菜单 提示和滚动条",
    "selector": ".toast-error",
    "label": "错误提示",
    "id": "target-358"
  },
  {
    "group": "28 分页 下拉菜单 提示和滚动条",
    "selector": ".toast-warning",
    "label": "警告提示",
    "id": "target-359"
  },
  {
    "group": "29 布局工具和状态名",
    "selector": ".flex-container",
    "label": "Flex 布局容器",
    "id": "target-360"
  },
  {
    "group": "29 布局工具和状态名",
    "selector": ".flexFlowColumn",
    "label": "纵向排列",
    "id": "target-361"
  },
  {
    "group": "29 布局工具和状态名",
    "selector": ".flex1",
    "label": "常用于占据可用空间的弹性项",
    "id": "target-362"
  },
  {
    "group": "29 布局工具和状态名",
    "selector": ".flexNoWrap",
    "label": "Flex 内容不换行",
    "id": "target-363"
  },
  {
    "group": "29 布局工具和状态名",
    "selector": ".wide100p",
    "label": "宽度百分之百工具类",
    "id": "target-364"
  },
  {
    "group": "29 布局工具和状态名",
    "selector": ".width100p",
    "label": "另一个宽度百分之百工具类 拼写不同",
    "id": "target-365"
  },
  {
    "group": "29 布局工具和状态名",
    "selector": ".alignitemscenter",
    "label": "垂直方向居中的布局工具类",
    "id": "target-366"
  },
  {
    "group": "29 布局工具和状态名",
    "selector": ".spaceBetween",
    "label": "在项目之间分配空间",
    "id": "target-367"
  },
  {
    "group": "29 布局工具和状态名",
    "selector": ".gridView",
    "label": "网格显示状态",
    "id": "target-368"
  },
  {
    "group": "29 布局工具和状态名",
    "selector": ".selected",
    "label": "选中状态 需要结合具体区域",
    "id": "target-369"
  },
  {
    "group": "29 布局工具和状态名",
    "selector": ".active",
    "label": "激活状态 需要结合具体区域",
    "id": "target-370"
  },
  {
    "group": "29 布局工具和状态名",
    "selector": ".disabled",
    "label": "禁用状态的外观标记",
    "id": "target-371"
  },
  {
    "group": "29 布局工具和状态名",
    "selector": ".displayNone",
    "label": "隐藏工具类",
    "id": "target-372"
  },
  {
    "group": "29 布局工具和状态名",
    "selector": ".hidden",
    "label": "隐藏状态类",
    "id": "target-373"
  },
  {
    "group": "29 布局工具和状态名",
    "selector": ".template_element",
    "label": "隐藏模板 不是当前可见控件",
    "id": "target-374"
  },
  {
    "group": "30 扩展面板和扩展管理",
    "selector": "#extensions-settings-button",
    "label": "顶栏扩展模块",
    "id": "target-375"
  },
  {
    "group": "30 扩展面板和扩展管理",
    "selector": "#rm_extensions_block",
    "label": "整个扩展设置面板",
    "id": "target-376"
  },
  {
    "group": "30 扩展面板和扩展管理",
    "selector": "#extensions_settings",
    "label": "扩展设置第一列",
    "id": "target-377"
  },
  {
    "group": "30 扩展面板和扩展管理",
    "selector": "#extensions_settings2",
    "label": "扩展设置第二列",
    "id": "target-378"
  },
  {
    "group": "30 扩展面板和扩展管理",
    "selector": "#extensions_details",
    "label": "扩展管理入口",
    "id": "target-379"
  },
  {
    "group": "30 扩展面板和扩展管理",
    "selector": "#third_party_extension_button",
    "label": "从仓库导入扩展按钮",
    "id": "target-380"
  },
  {
    "group": "30 扩展面板和扩展管理",
    "selector": ".extension_container",
    "label": "单个扩展的设置占位容器",
    "id": "target-381"
  },
  {
    "group": "31 正则 快捷回复 翻译和记忆",
    "selector": "#regex_container",
    "label": "正则扩展设置外层",
    "id": "target-382"
  },
  {
    "group": "31 正则 快捷回复 翻译和记忆",
    "selector": "#qr_container",
    "label": "快捷回复设置外层",
    "id": "target-383"
  },
  {
    "group": "31 正则 快捷回复 翻译和记忆",
    "selector": "#translation_container",
    "label": "翻译设置外层",
    "id": "target-384"
  },
  {
    "group": "31 正则 快捷回复 翻译和记忆",
    "selector": "#summarize_container",
    "label": "摘要或记忆设置外层",
    "id": "target-385"
  },
  {
    "group": "31 正则 快捷回复 翻译和记忆",
    "selector": "#vectors_container",
    "label": "向量化设置外层",
    "id": "target-386"
  },
  {
    "group": "31 正则 快捷回复 翻译和记忆",
    "selector": "#caption_container",
    "label": "图片描述设置外层",
    "id": "target-387"
  },
  {
    "group": "32 表情 图库 生图 语音和资源",
    "selector": "#expressions_container",
    "label": "角色表情设置外层",
    "id": "target-388"
  },
  {
    "group": "32 表情 图库 生图 语音和资源",
    "selector": "#sd_container",
    "label": "图片生成设置外层",
    "id": "target-389"
  },
  {
    "group": "32 表情 图库 生图 语音和资源",
    "selector": "#tts_container",
    "label": "文字转语音设置外层",
    "id": "target-390"
  },
  {
    "group": "32 表情 图库 生图 语音和资源",
    "selector": "#assets_container",
    "label": "资源管理设置外层",
    "id": "target-391"
  },
  {
    "group": "32 表情 图库 生图 语音和资源",
    "selector": "#stt_container",
    "label": "语音转文字预留设置位置",
    "id": "target-392"
  },
  {
    "group": "32 表情 图库 生图 语音和资源",
    "selector": "#audio_container",
    "label": "音频扩展预留设置位置",
    "id": "target-393"
  },
  {
    "group": "32 表情 图库 生图 语音和资源",
    "selector": "#live2d_container",
    "label": "Live2D 扩展预留设置位置",
    "id": "target-394"
  },
  {
    "group": "32 表情 图库 生图 语音和资源",
    "selector": "#vrm_container",
    "label": "VRM 扩展预留设置位置",
    "id": "target-395"
  },
  {
    "group": "32 表情 图库 生图 语音和资源",
    "selector": "#websearch_container",
    "label": "网页搜索扩展预留设置位置",
    "id": "target-396"
  },
  {
    "group": "32 表情 图库 生图 语音和资源",
    "selector": "#timelines_container",
    "label": "时间线扩展预留设置位置",
    "id": "target-397"
  },
  {
    "group": "33 正则编辑器内部",
    "selector": ".regex_editor",
    "label": "正则编辑内容区域",
    "id": "target-398"
  },
  {
    "group": "33 正则编辑器内部",
    "selector": "#regex_test_mode",
    "label": "正则测试区域",
    "id": "target-399"
  },
  {
    "group": "33 正则编辑器内部",
    "selector": "#regex_test_input",
    "label": "测试输入文本框",
    "id": "target-400"
  },
  {
    "group": "33 正则编辑器内部",
    "selector": "#regex_test_output",
    "label": "测试输出文本框",
    "id": "target-401"
  },
  {
    "group": "33 正则编辑器内部",
    "selector": ".regex-script-label",
    "label": "正则列表的一行",
    "id": "target-402"
  },
  {
    "group": "33 正则编辑器内部",
    "selector": ".regex_script_name",
    "label": "正则名字",
    "id": "target-403"
  },
  {
    "group": "33 正则编辑器内部",
    "selector": ".regex_script_buttons",
    "label": "正则操作按钮区域",
    "id": "target-404"
  },
  {
    "group": "33 正则编辑器内部",
    "selector": ".edit_existing_regex",
    "label": "编辑这条正则",
    "id": "target-405"
  },
  {
    "group": "33 正则编辑器内部",
    "selector": ".export_regex",
    "label": "导出这条正则",
    "id": "target-406"
  },
  {
    "group": "33 正则编辑器内部",
    "selector": ".delete_regex",
    "label": "删除这条正则",
    "id": "target-407"
  },
  {
    "group": "34 快捷回复内部",
    "selector": "#qr--settings",
    "label": "快捷回复设置主体",
    "id": "target-408"
  },
  {
    "group": "34 快捷回复内部",
    "selector": "#qr--global-setList",
    "label": "全局快捷回复集合列表",
    "id": "target-409"
  },
  {
    "group": "34 快捷回复内部",
    "selector": "#qr--chat-setList",
    "label": "聊天快捷回复集合列表",
    "id": "target-410"
  },
  {
    "group": "34 快捷回复内部",
    "selector": "#qr--character-setList",
    "label": "角色快捷回复集合列表",
    "id": "target-411"
  },
  {
    "group": "34 快捷回复内部",
    "selector": "#qr--editor",
    "label": "快捷回复集合编辑区域",
    "id": "target-412"
  },
  {
    "group": "34 快捷回复内部",
    "selector": "#qr--set",
    "label": "当前集合选择框",
    "id": "target-413"
  },
  {
    "group": "34 快捷回复内部",
    "selector": "#qr--set-qrList",
    "label": "当前集合中的快捷回复列表",
    "id": "target-414"
  },
  {
    "group": "34 快捷回复内部",
    "selector": "#qr--modalEditor",
    "label": "单条快捷回复的编辑窗口",
    "id": "target-415"
  },
  {
    "group": "34 快捷回复内部",
    "selector": "#qr--modal-label",
    "label": "按钮文字输入框",
    "id": "target-416"
  },
  {
    "group": "34 快捷回复内部",
    "selector": "#qr--modal-message",
    "label": "消息或脚本内容编辑框",
    "id": "target-417"
  },
  {
    "group": "34 快捷回复内部",
    "selector": "#qr--modal-execute",
    "label": "执行按钮",
    "id": "target-418"
  },
  {
    "group": "34 快捷回复内部",
    "selector": "#qr--modal-stop",
    "label": "停止执行按钮",
    "id": "target-419"
  },
  {
    "group": "35 数据库和文件管理内部",
    "selector": ".dataBankAttachments",
    "label": "数据银行文件管理区域",
    "id": "target-420"
  },
  {
    "group": "35 数据库和文件管理内部",
    "selector": "#attachmentSearch",
    "label": "文件搜索框",
    "id": "target-421"
  },
  {
    "group": "35 数据库和文件管理内部",
    "selector": "#attachmentSort",
    "label": "文件排序框",
    "id": "target-422"
  },
  {
    "group": "35 数据库和文件管理内部",
    "selector": ".globalAttachmentsList",
    "label": "全局文件列表",
    "id": "target-423"
  },
  {
    "group": "35 数据库和文件管理内部",
    "selector": ".characterAttachmentsList",
    "label": "角色文件列表",
    "id": "target-424"
  },
  {
    "group": "35 数据库和文件管理内部",
    "selector": ".chatAttachmentsList",
    "label": "当前聊天文件列表",
    "id": "target-425"
  },
  {
    "group": "35 数据库和文件管理内部",
    "selector": ".attachmentListItem",
    "label": "一个文件条目",
    "id": "target-426"
  },
  {
    "group": "35 数据库和文件管理内部",
    "selector": ".attachmentListItemName",
    "label": "文件条目的名字",
    "id": "target-427"
  },
  {
    "group": "35 数据库和文件管理内部",
    "selector": ".viewAttachmentButton",
    "label": "查看文件按钮",
    "id": "target-428"
  },
  {
    "group": "35 数据库和文件管理内部",
    "selector": ".downloadAttachmentButton",
    "label": "下载文件按钮",
    "id": "target-429"
  },
  {
    "group": "36 连接配置内部",
    "selector": "#connection_profiles",
    "label": "连接配置选择下拉框",
    "id": "target-430"
  },
  {
    "group": "36 连接配置内部",
    "selector": "#view_connection_profile",
    "label": "查看连接配置按钮",
    "id": "target-431"
  },
  {
    "group": "36 连接配置内部",
    "selector": "#create_connection_profile",
    "label": "新建连接配置按钮",
    "id": "target-432"
  },
  {
    "group": "36 连接配置内部",
    "selector": "#update_connection_profile",
    "label": "更新连接配置按钮",
    "id": "target-433"
  },
  {
    "group": "36 连接配置内部",
    "selector": "#edit_connection_profile",
    "label": "编辑连接配置按钮",
    "id": "target-434"
  },
  {
    "group": "36 连接配置内部",
    "selector": "#delete_connection_profile",
    "label": "删除连接配置按钮",
    "id": "target-435"
  },
  {
    "group": "36 连接配置内部",
    "selector": "#connection_profile_details_content",
    "label": "连接配置详情内容",
    "id": "target-436"
  },
  {
    "group": "37 摘要和向量设置内部",
    "selector": "#memory_settings",
    "label": "摘要记忆设置主体",
    "id": "target-437"
  },
  {
    "group": "37 摘要和向量设置内部",
    "selector": "#memory_contents",
    "label": "当前摘要内容输入框",
    "id": "target-438"
  },
  {
    "group": "37 摘要和向量设置内部",
    "selector": "#memory_prompt",
    "label": "摘要生成提示词输入框",
    "id": "target-439"
  },
  {
    "group": "37 摘要和向量设置内部",
    "selector": "#memory_template",
    "label": "摘要注入模板输入框",
    "id": "target-440"
  },
  {
    "group": "37 摘要和向量设置内部",
    "selector": "#memory_force_summarize",
    "label": "立即生成摘要按钮",
    "id": "target-441"
  },
  {
    "group": "37 摘要和向量设置内部",
    "selector": ".vectors_settings",
    "label": "向量设置主体",
    "id": "target-442"
  },
  {
    "group": "37 摘要和向量设置内部",
    "selector": "#vectors_source",
    "label": "向量服务来源选择框",
    "id": "target-443"
  },
  {
    "group": "37 摘要和向量设置内部",
    "selector": "#vectors_query",
    "label": "检索查询参数输入框",
    "id": "target-444"
  },
  {
    "group": "37 摘要和向量设置内部",
    "selector": "#vectors_template",
    "label": "聊天向量注入模板",
    "id": "target-445"
  },
  {
    "group": "37 摘要和向量设置内部",
    "selector": "#vectors_chats_settings",
    "label": "聊天向量设置区域",
    "id": "target-446"
  },
  {
    "group": "37 摘要和向量设置内部",
    "selector": "#vectors_files_settings",
    "label": "文件向量设置区域",
    "id": "target-447"
  },
  {
    "group": "37 摘要和向量设置内部",
    "selector": "#vectorize_progress",
    "label": "向量化进度展示区",
    "id": "target-448"
  },
  {
    "group": "38 表情 图片描述和翻译内部",
    "selector": ".expression_settings",
    "label": "表情设置主体",
    "id": "target-449"
  },
  {
    "group": "38 表情 图片描述和翻译内部",
    "selector": "#expression_api",
    "label": "表情分类服务选择框",
    "id": "target-450"
  },
  {
    "group": "38 表情 图片描述和翻译内部",
    "selector": "#expression_llm_prompt",
    "label": "表情分类提示词输入框",
    "id": "target-451"
  },
  {
    "group": "38 表情 图片描述和翻译内部",
    "selector": "#expression_fallback",
    "label": "默认表情选择框",
    "id": "target-452"
  },
  {
    "group": "38 表情 图片描述和翻译内部",
    "selector": "#image_list",
    "label": "表情图片列表",
    "id": "target-453"
  },
  {
    "group": "38 表情 图片描述和翻译内部",
    "selector": ".caption_settings",
    "label": "图片描述设置主体",
    "id": "target-454"
  },
  {
    "group": "38 表情 图片描述和翻译内部",
    "selector": "#caption_source",
    "label": "图片描述来源选择框",
    "id": "target-455"
  },
  {
    "group": "38 表情 图片描述和翻译内部",
    "selector": "#caption_prompt",
    "label": "图片描述提示词输入框",
    "id": "target-456"
  },
  {
    "group": "38 表情 图片描述和翻译内部",
    "selector": "#caption_template",
    "label": "图片描述注入模板",
    "id": "target-457"
  },
  {
    "group": "38 表情 图片描述和翻译内部",
    "selector": ".translation_settings",
    "label": "翻译设置主体",
    "id": "target-458"
  },
  {
    "group": "38 表情 图片描述和翻译内部",
    "selector": "#translation_provider",
    "label": "翻译服务选择框",
    "id": "target-459"
  },
  {
    "group": "38 表情 图片描述和翻译内部",
    "selector": "#translation_target_language",
    "label": "翻译目标语言选择框",
    "id": "target-460"
  },
  {
    "group": "38 表情 图片描述和翻译内部",
    "selector": "#translation_clear",
    "label": "清除翻译按钮",
    "id": "target-461"
  },
  {
    "group": "39 语音设置内部",
    "selector": "#tts_settings",
    "label": "文字转语音设置主体",
    "id": "target-462"
  },
  {
    "group": "39 语音设置内部",
    "selector": "#tts_status",
    "label": "语音服务状态文字",
    "id": "target-463"
  },
  {
    "group": "39 语音设置内部",
    "selector": "#tts_provider",
    "label": "语音服务选择框",
    "id": "target-464"
  },
  {
    "group": "39 语音设置内部",
    "selector": "#tts_provider_settings",
    "label": "所选语音服务的设置表单",
    "id": "target-465"
  },
  {
    "group": "39 语音设置内部",
    "selector": "#tts_voicemap_block",
    "label": "声音映射区域",
    "id": "target-466"
  },
  {
    "group": "39 语音设置内部",
    "selector": "#playback_rate_block",
    "label": "朗读速度设置区域",
    "id": "target-467"
  },
  {
    "group": "39 语音设置内部",
    "selector": "#playback_rate",
    "label": "朗读速度滑条",
    "id": "target-468"
  },
  {
    "group": "39 语音设置内部",
    "selector": "#tts_voices",
    "label": "声音列表按钮",
    "id": "target-469"
  },
  {
    "group": "40 欢迎页最近聊天内部",
    "selector": ".welcomeHeaderTitle",
    "label": "欢迎页标题文字",
    "id": "target-470"
  },
  {
    "group": "40 欢迎页最近聊天内部",
    "selector": ".welcomeShortcuts",
    "label": "欢迎页快捷入口区域",
    "id": "target-471"
  },
  {
    "group": "40 欢迎页最近聊天内部",
    "selector": ".welcomeRecent",
    "label": "最近聊天区域",
    "id": "target-472"
  },
  {
    "group": "40 欢迎页最近聊天内部",
    "selector": ".recentChatList",
    "label": "最近聊天列表",
    "id": "target-473"
  },
  {
    "group": "40 欢迎页最近聊天内部",
    "selector": ".recentChat",
    "label": "一个最近聊天条目",
    "id": "target-474"
  },
  {
    "group": "40 欢迎页最近聊天内部",
    "selector": ".recentChatInfo",
    "label": "条目的信息区域",
    "id": "target-475"
  },
  {
    "group": "40 欢迎页最近聊天内部",
    "selector": ".recentChat .chatName",
    "label": "条目的聊天名字",
    "id": "target-476"
  },
  {
    "group": "40 欢迎页最近聊天内部",
    "selector": ".recentChat .chatMessage",
    "label": "条目的消息预览",
    "id": "target-477"
  },
  {
    "group": "40 欢迎页最近聊天内部",
    "selector": ".recentChat .chatActions",
    "label": "条目的操作按钮区",
    "id": "target-478"
  },
  {
    "group": "40 欢迎页最近聊天内部",
    "selector": ".recentChat .pinChat",
    "label": "置顶聊天按钮",
    "id": "target-479"
  },
  {
    "group": "40 欢迎页最近聊天内部",
    "selector": ".recentChat .renameChat",
    "label": "重命名聊天按钮",
    "id": "target-480"
  },
  {
    "group": "40 欢迎页最近聊天内部",
    "selector": ".recentChat .deleteChat",
    "label": "删除聊天按钮",
    "id": "target-481"
  },
  {
    "group": "41 登录与密码恢复",
    "selector": "#userSelectBlock",
    "label": "选择用户的区域",
    "id": "target-482"
  },
  {
    "group": "41 登录与密码恢复",
    "selector": "#userList",
    "label": "可登录用户列表",
    "id": "target-483"
  },
  {
    "group": "41 登录与密码恢复",
    "selector": "#handleEntryBlock",
    "label": "账号输入区域",
    "id": "target-484"
  },
  {
    "group": "41 登录与密码恢复",
    "selector": "#userHandle",
    "label": "账号输入框",
    "id": "target-485"
  },
  {
    "group": "41 登录与密码恢复",
    "selector": "#passwordEntryBlock",
    "label": "密码输入区域",
    "id": "target-486"
  },
  {
    "group": "41 登录与密码恢复",
    "selector": "#userPassword",
    "label": "密码输入框",
    "id": "target-487"
  },
  {
    "group": "41 登录与密码恢复",
    "selector": "#loginButton",
    "label": "登录按钮",
    "id": "target-488"
  },
  {
    "group": "41 登录与密码恢复",
    "selector": "#passwordRecoveryBlock",
    "label": "密码恢复区域",
    "id": "target-489"
  },
  {
    "group": "41 登录与密码恢复",
    "selector": "#recoveryCode",
    "label": "恢复码输入框",
    "id": "target-490"
  },
  {
    "group": "41 登录与密码恢复",
    "selector": "#newPassword",
    "label": "新密码输入框",
    "id": "target-491"
  },
  {
    "group": "41 登录与密码恢复",
    "selector": "#errorMessage",
    "label": "错误提示区域",
    "id": "target-492"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mesAvatarWrapper",
    "label": "聊天头像外层（参考现有主题）",
    "id": "target-493"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes_name_text",
    "label": "聊天角色名字（参考现有主题）",
    "id": "target-494"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes_edit_buttons",
    "label": "消息编辑按钮组（参考现有主题）",
    "id": "target-495"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .extraMesButtonsHint",
    "label": "更多消息按钮提示（参考现有主题）",
    "id": "target-496"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .tokenCounterDisplay",
    "label": "消息 token 计数（参考现有主题）",
    "id": "target-497"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#rm_ch_create_block #avatar_div_div",
    "label": "角色创建页头像预览（参考现有主题）",
    "id": "target-498"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .avatar .avatar_text",
    "label": "聊天头像中的文字备用显示",
    "id": "target-499"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mesAvatarWrapper",
    "label": "消息头像与计时信息外层",
    "id": "target-500"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mesAvatarWrapper + .mes_block",
    "label": "紧邻头像外层的消息正文区域",
    "id": "target-501"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mesAvatarWrapper .mes_timer",
    "label": "头像外层中的消息计时器",
    "id": "target-502"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mesAvatarWrapper .mesToken",
    "label": "头像外层中的消息 Token 显示",
    "id": "target-503"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mesAvatarWrapper .tokenCounter",
    "label": "头像外层中的 Token 计数",
    "id": "target-504"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mesAvatarWrapper > div:last-child",
    "label": "头像外层最后一个区块",
    "id": "target-505"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mesAvatarWrapper > span:last-child",
    "label": "头像外层最后一个文字项",
    "id": "target-506"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .ch_name .mesIDDisplay",
    "label": "角色名区域里的消息楼层编号",
    "id": "target-507"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .ch_name > .flex-container.flex1",
    "label": "角色名区域里的弹性排列内容",
    "id": "target-508"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .extraMesButtons",
    "label": "消息额外操作按钮区域",
    "id": "target-509"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .extraMesButtons > .mes_button",
    "label": "额外操作区里的单个消息按钮",
    "id": "target-510"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mes_block .mes_edit_buttons",
    "label": "消息正文区域里的编辑按钮组",
    "id": "target-511"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mes_buttons > .extraMesButtonsHint",
    "label": "消息操作区的更多按钮提示",
    "id": "target-512"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mes_buttons > .mes_bookmark",
    "label": "消息操作区的书签按钮",
    "id": "target-513"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mes_buttons > .mes_flag",
    "label": "消息操作区的标记按钮",
    "id": "target-514"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mes_buttons > .mes_button.fa-flag",
    "label": "消息操作区的旗标图标按钮",
    "id": "target-515"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mes_buttons > .mes_button",
    "label": "消息操作区里的单个按钮",
    "id": "target-516"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mes_edit_buttons > .menu_button",
    "label": "消息编辑菜单里的通用按钮",
    "id": "target-517"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mes_edit_buttons > .mes_edit_cancel",
    "label": "取消消息编辑按钮",
    "id": "target-518"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mes_edit_buttons > .mes_edit_delete",
    "label": "编辑菜单里的删除按钮",
    "id": "target-519"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mes_edit_buttons > .mes_edit_done",
    "label": "完成消息编辑按钮",
    "id": "target-520"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mes_text i",
    "label": "消息正文里的斜体标记",
    "id": "target-521"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mes_text video",
    "label": "消息正文里播放的视频",
    "id": "target-522"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .name_text",
    "label": "消息中的简化角色名文字",
    "id": "target-523"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes .mes_name_text",
    "label": "消息中的角色名专用文字",
    "id": "target-524"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#chat .mes[is_user=\"true\"] .mes_text blockquote",
    "label": "用户消息正文中的引用块",
    "id": "target-525"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#extensions_settings2 .inline-drawer",
    "label": "扩展设置区里的折叠面板",
    "id": "target-526"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#extensions_settings2 .inline-drawer-content",
    "label": "扩展设置折叠面板内容",
    "id": "target-527"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#extensions_settings2 .inline-drawer-header",
    "label": "扩展设置折叠面板标题",
    "id": "target-528"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#extensions_settings2 .standoutHeader",
    "label": "扩展设置里的突出标题",
    "id": "target-529"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#extensions_settings .inline-drawer",
    "label": "旧扩展设置区的折叠面板",
    "id": "target-530"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#leftSendForm #extensionsMenuButton",
    "label": "输入栏左侧的扩展菜单按钮",
    "id": "target-531"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#leftSendForm #options_button",
    "label": "输入栏左侧的选项按钮",
    "id": "target-532"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#rightSendForm #stscript_continue",
    "label": "输入栏右侧的脚本继续按钮",
    "id": "target-533"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#rightSendForm #stscript_pause",
    "label": "输入栏右侧的脚本暂停按钮",
    "id": "target-534"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#rightSendForm #stscript_stop",
    "label": "输入栏右侧的脚本停止按钮",
    "id": "target-535"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#rightSendForm #mes_continue",
    "label": "输入栏右侧的继续生成按钮",
    "id": "target-536"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#rightSendForm #mes_impersonate",
    "label": "输入栏右侧的代写用户消息按钮",
    "id": "target-537"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#rightSendForm #mes_stop",
    "label": "输入栏右侧的停止生成按钮",
    "id": "target-538"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#rightSendForm #send_but",
    "label": "输入栏右侧的发送按钮",
    "id": "target-539"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#rm_ch_create_block #avatar_div_div > #avatar_load_preview",
    "label": "角色创建页上传后的头像预览",
    "id": "target-540"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#right-nav-panel .hotswap > .avatar.interactable.character_select",
    "label": "角色抽屉里的快速切换头像",
    "id": "target-541"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#rm_print_characters_block .character_select > .avatar",
    "label": "角色卡列表中的头像容器",
    "id": "target-542"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#user_avatar_block .avatar-container > .avatar",
    "label": "用户人设列表中的头像容器",
    "id": "target-543"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#persona_connections_list > .avatar.interactable",
    "label": "人设关联列表中的头像",
    "id": "target-544"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#top-settings-holder .drawer-toggle .drawer-icon",
    "label": "顶栏抽屉开关里的图标",
    "id": "target-545"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#top-settings-holder .drawer-toggle:has(.openIcon)",
    "label": "顶栏当前展开的抽屉开关",
    "id": "target-546"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#top-settings-holder #WI-SP-button .drawer-icon",
    "label": "顶栏世界书入口图标",
    "id": "target-547"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#top-settings-holder #advanced-formatting-button .drawer-icon",
    "label": "顶栏高级格式入口图标",
    "id": "target-548"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#top-settings-holder #ai-config-button .drawer-icon",
    "label": "顶栏 AI 参数入口图标",
    "id": "target-549"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#top-settings-holder #backgrounds-drawer-toggle .drawer-icon",
    "label": "顶栏背景管理入口图标",
    "id": "target-550"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#top-settings-holder #extensions-settings-button .drawer-icon",
    "label": "顶栏扩展设置入口图标",
    "id": "target-551"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#top-settings-holder #leftNavDrawerIcon",
    "label": "顶栏左侧导航入口图标",
    "id": "target-552"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#top-settings-holder #logo_block .drawer-icon",
    "label": "顶栏 Logo 区域图标",
    "id": "target-553"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#top-settings-holder #persona-management-button .drawer-icon",
    "label": "顶栏人设管理入口图标",
    "id": "target-554"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#top-settings-holder #rightNavHolder .drawer-icon",
    "label": "顶栏角色抽屉入口图标",
    "id": "target-555"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#top-settings-holder #rightNavDrawerIcon",
    "label": "顶栏角色导航入口图标",
    "id": "target-556"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#top-settings-holder #sys-settings-button .drawer-icon",
    "label": "顶栏系统设置入口图标",
    "id": "target-557"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#top-settings-holder #table_database_settings_drawer .drawer-icon",
    "label": "顶栏数据库管理入口图标",
    "id": "target-558"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#top-settings-holder #user-settings-button .drawer-icon",
    "label": "顶栏用户设置入口图标",
    "id": "target-559"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#top-settings-holder #API-status-top",
    "label": "顶栏 API 连接状态显示",
    "id": "target-560"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#sheld > #chat",
    "label": "聊天主容器里的聊天记录区",
    "id": "target-561"
  },
  {
    "group": "参考主题中实际用到的类名",
    "selector": "#sheld > #form_sheld",
    "label": "聊天主容器里的输入区",
    "id": "target-562"
  },
  {
    "group": "本地扩展样式中引用的酒馆类名",
    "selector": "#chat .mes:not(#_) .mes_text:not(#_) em",
    "label": "消息正文中的强调文字",
    "id": "target-563"
  },
  {
    "group": "本地扩展样式中引用的酒馆类名",
    "selector": "#chat .mes:not(#_) .mes_text:not(#_) i.italic",
    "label": "消息正文里的斜体文字",
    "id": "target-564"
  },
  {
    "group": "本地扩展样式中引用的酒馆类名",
    "selector": "#WorldInfo .world_entry",
    "label": "世界书条目卡片",
    "id": "target-565"
  },
  {
    "group": "本地扩展样式中引用的酒馆类名",
    "selector": ".mes",
    "label": "单条聊天消息容器",
    "id": "target-566"
  },
  {
    "group": "本地扩展样式中引用的酒馆类名",
    "selector": ".mes_block",
    "label": "聊天消息内容块",
    "id": "target-567"
  },
  {
    "group": "本地扩展样式中引用的酒馆类名",
    "selector": ".mes_text",
    "label": "聊天消息正文文字区",
    "id": "target-568"
  },
  {
    "group": "本地扩展样式中引用的酒馆类名",
    "selector": "#stscript_pause",
    "label": "脚本暂停按钮",
    "id": "target-569"
  },
  {
    "group": "本地扩展样式中引用的酒馆类名",
    "selector": "#stscript_stop",
    "label": "脚本停止按钮",
    "id": "target-570"
  },
  {
    "group": "完整教程补充的头像相关类名",
    "selector": ".avatar",
    "label": "所有页面的通用头像容器",
    "id": "target-571"
  },
  {
    "group": "完整教程补充的头像相关类名",
    "selector": "#user_avatar_block .avatar",
    "label": "用户人设区中的头像",
    "id": "target-572"
  },
  {
    "group": "完整教程补充的头像相关类名",
    "selector": ".avatar-container.selected",
    "label": "当前选中的头像容器",
    "id": "target-573"
  },
  {
    "group": "完整教程补充的头像相关类名",
    "selector": ".avatar-container .selected",
    "label": "头像容器中带选中状态的内容",
    "id": "target-574"
  },
  {
    "group": "完整教程补充的头像相关类名",
    "selector": ".avatar img",
    "label": "通用头像容器内的图片",
    "id": "target-575"
  },
  {
    "group": "28 分页 下拉菜单 提示和滚动条",
    "selector": "*::-webkit-scrollbar",
    "label": "所有滚动条轨道（宽度、背景）",
    "id": "target-576"
  },
  {
    "group": "28 分页 下拉菜单 提示和滚动条",
    "selector": "*::-webkit-scrollbar-thumb",
    "label": "所有滚动条滑块（颜色、圆角）",
    "id": "target-577"
  },
  {
    "group": "34 快捷回复内部",
    "selector": ".qr--button",
    "label": "快捷回复按钮（聊天里那排快捷按钮）",
    "id": "target-578"
  },
  {
    "group": "34 快捷回复内部",
    "selector": ".qr--buttons",
    "label": "快捷回复按钮组（包住一排按钮的容器）",
    "id": "target-579"
  },
  {
    "group": "34 快捷回复内部",
    "selector": ".qr--button-label",
    "label": "快捷回复按钮上的文字",
    "id": "target-580"
  },
  {
    "group": "46 手机与小屏适配",
    "selector": ".mobile",
    "label": "手机小屏布局时的页面容器",
    "id": "target-581"
  },
  {
    "group": "46 手机与小屏适配",
    "selector": ".mobile-only-menu-toggle",
    "label": "手机上才出现的菜单开关按钮",
    "id": "target-582"
  },
  {
    "group": "46 手机与小屏适配",
    "selector": ".mobile-menu-open",
    "label": "手机菜单展开时的页面状态",
    "id": "target-583"
  }
];
