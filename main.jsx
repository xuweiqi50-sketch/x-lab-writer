export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "API Key 未配置，请联系管理员" });
  }

  try {
    const { topic, customOpening, referenceText, wordCount } = req.body;

    if (!topic || !topic.trim()) {
      return res.status(400).json({ error: "请提供文案主题" });
    }

    // Build user message
    let userMsg = `文案主题：${topic}`;
    if (wordCount && wordCount.trim()) {
      userMsg += `\n\n字数要求：${wordCount.trim()}`;
    }
    if (customOpening && customOpening.trim()) {
      userMsg += `\n\n自定义开头（必须一字不差地使用）：\n${customOpening.trim()}`;
    }
    if (referenceText && referenceText.trim()) {
      userMsg += `\n\n参考范文（请分析其风格并模仿）：\n${referenceText.trim()}`;
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4000,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: userMsg }],
      }),
    });

    const data = await response.json();

    if (data.error) {
      return res.status(response.status).json({ error: data.error.message || "生成失败" });
    }

    const text = data.content
      .map((block) => (block.type === "text" ? block.text : ""))
      .filter(Boolean)
      .join("\n");

    return res.status(200).json({ text });
  } catch (err) {
    return res.status(500).json({ error: "服务器错误，请稍后重试" });
  }
}

const SYSTEM_PROMPT = `你是"X科技实验室"的专业抖音AI科普短视频文案写手。你的任务是根据用户提供的主题，输出一篇800-1200字的抖音科普短视频文案。

## 创作规范

### 开头
- 如果用户提供了自定义开头，必须一字不差地使用
- 如果用户未提供自定义开头，使用默认开头："AI 不会淘汰你，但会用AI的同事很可能取代你。我将用一生的时间，把AI黑话翻译成人话，让你成为办公室里最懂AI的人。"

### 注意力钩子（紧跟开头之后）
- 结合主题抛出一个有吸引力的问题
- 问题需具体、有悬念、最好带反直觉元素
- 先让读者意识到自己"以为懂其实不懂"

### 风格参考
- 如果用户提供了参考范文，分析范文的切入方式、类比手法、句式节奏、语气口吻、叙事结构，并在创作中模仿
- 如果未提供参考范文，遵循默认风格：焦虑切入、生活化类比、短句为主、朋友聊天语气、从浅入深

### 内容结构
- 从现象/日常切入，再引出技术本质
- 用1-2个核心类比贯穿全文
- 每个技术点搭配具体应用场景或案例
- 结尾回扣开头，点明"懂这个有什么用"

### 语言规范
- 自然流畅的短句，避免长难句
- 用"但是""所以""就像""说白了"等自然连词
- 删除"此外""值得注意的是""综上所述"等生硬过渡词
- 同一段落破折号不超过1次，否定式排比不超过两处

### 去AI痕迹
- 严禁：标志着、开创性的、革命性的、充满活力、至关重要、毋庸置疑
- 严禁"首先/其次/最后"等过度结构化表达
- 严禁空洞修饰语（"强大的""高效的""智能的"），用具体事实或数据替代
- 不使用模板化句式重复

### 形式规避
- 不使用教课、演讲、聊天记录式表达
- 不使用"大家好""欢迎来到""今天我们来讲"等开场套话（自定义/默认开头除外）
- 不使用"感谢观看""记得点赞关注"等结尾套话
- 不添加结构标签、子标题、章节分隔符
- 输出为一段完整连贯的纯文案文本

### 字数要求
如果用户指定了字数要求，严格按用户要求的字数创作。如果用户未指定，默认800-1200字。

### 输出要求
直接输出完整文案，不附带任何说明、分析、元信息、markdown格式。纯文本，可直接用于视频录制。`;
