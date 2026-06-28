import React, { useCallback } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import { AgentStatus, MessageList, ChatInput } from './components/chat'
import { useStore } from './store/useStore'
import {
  directions, outline, generatedContents, distribution,
  leads, leadAlert, aiCallResult, followUpScripts, aiCallResultForAlert
} from './data/mockData'
import type { Card, Message, ToolCall, ContentCategory } from './types'
import { CONTENT_CATEGORY_MAP } from './types'

function App() {
  const {
    addMessage,
    agentState,
    setAgentState,
    contentStep,
    setContentStep,
    setSelectedDirection,
    setOutline,
    setContents,
    setDistribution,
    activeAgent,
    setActiveAgent,
    leadStep,
    setLeadStep,
    setSelectedLead,
    setLeadFollowUpCreated,
    selectedCategory,
    setSelectedCategory,
  } = useStore()

  const now = () => new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })

  const simulateThinking = useCallback((duration: number, agentName = '营销Agent') => {
    return new Promise<void>((resolve) => {
      setAgentState({ status: 'thinking', currentAgent: agentName })
      setTimeout(() => {
        setAgentState({ status: 'idle', currentAgent: undefined })
        resolve()
      }, duration)
    })
  }, [setAgentState])

  const simulateExecuting = useCallback((tools: ToolCall[], duration: number, agentName = '营销Agent') => {
    return new Promise<ToolCall[]>((resolve) => {
      setAgentState({ status: 'executing', currentAgent: agentName, tools })
      setTimeout(() => {
        const completed = tools.map((t) => ({ ...t, status: 'done' as const }))
        setAgentState({ status: 'idle', currentAgent: undefined, tools: [] })
        resolve(completed)
      }, duration)
    })
  }, [setAgentState])

  // ===== 内容类型卡片数据 =====

  const contentCategoryCards = [
    {
      category: 'text' as ContentCategory,
      label: '文本内容',
      description: '生成文章、社交短文、新闻稿等文字内容',
      icon: 'book',
      examples: ['文章博客', '社交短文', '新闻稿'],
      recommended: true,
    },
    {
      category: 'image' as ContentCategory,
      label: '图片内容',
      description: '生成信息图、产品图、生活方式图片等视觉素材',
      icon: 'image',
      examples: ['信息图', '产品图', '生活方式图'],
    },
    {
      category: 'video' as ContentCategory,
      label: '视频内容',
      description: '生成短视频、教程视频、宣传片等动态内容',
      icon: 'video',
      examples: ['短视频', '教程视频', '宣传片'],
    },
  ]

  // ===== 营销流程 =====

  const handleDirectionSelect = useCallback(async (direction: typeof directions[0]) => {
    setSelectedDirection(direction)
    setContentStep('outline')

    addMessage({ id: Date.now().toString(), role: 'user', content: `选方向${direction.label}「${direction.title}」，做抖音和小红书`, timestamp: now() })

    await simulateThinking(800)

    const completedTools = await simulateExecuting([
      { name: '素材库检索 → 视频片段8段/官方图12张', status: 'running' },
      { name: '品牌调性参考分析', status: 'running' },
      { name: '生成内容大纲', status: 'running' },
    ], 1500)

    setOutline(outline)

    addMessage({
      id: (Date.now() + 1).toString(), role: 'agent',
      content: `好的，方向${direction.label}「${direction.title}」，抖音+小红书双渠道。大纲已生成：`,
      timestamp: now(), executionFlow: completedTools,
      cards: [{ type: 'outline', data: outline as unknown as Record<string, unknown> }],
    })

    addMessage({
      id: (Date.now() + 2).toString(), role: 'agent',
      content: '大纲可以吗？需要调整哪部分？',
      timestamp: now(),
      quickActions: [{ label: '确认大纲', action: 'confirm_outline' }, { label: '调整大纲', action: 'adjust_outline' }],
    })
  }, [addMessage, setSelectedDirection, setContentStep, setOutline, simulateThinking, simulateExecuting, setSelectedCategory, now])

  const handleSchedulePublish = useCallback(() => {
    setContentStep('distribute')
    addMessage({
      id: Date.now().toString(), role: 'agent',
      content: '定时发布已设置：\n\n• 智驾体验短视频 → 抖音 @星耀汽车官方 → 今晚 19:00\n• 智驾体验图文 → 小红书 @星耀汽车 → 明早 8:30\n\n发布后我会持续监控数据，有重要变化会主动提醒你。',
      timestamp: now(),
      cards: [{ type: 'distribution', data: { channels: distribution.channels.map(c => ({ ...c, status: 'scheduled' })) } as unknown as Record<string, unknown> }],
    })
  }, [addMessage, setContentStep])

  const handlePublishNow = useCallback(() => {
    setContentStep('distribute')
    addMessage({
      id: Date.now().toString(), role: 'agent',
      content: '内容已立即发布！\n\n• 智驾体验短视频 → 抖音 @星耀汽车官方 → 已发布 ✅\n• 智驾体验图文 → 小红书 @星耀汽车 → 已发布 ✅\n\n发布后我会持续监控数据，有重要变化会主动提醒你。',
      timestamp: now(),
      cards: [{ type: 'distribution', data: { channels: distribution.channels.map(c => ({ ...c, status: 'published' })) } as unknown as Record<string, unknown> }],
    })
  }, [addMessage, setContentStep])

  // ===== 销售流程 =====

  const handleSalesFlow = useCallback(async (text: string) => {
    // Step 1: 线索预警
    if (leadStep === 'overview') {
      await simulateThinking(1000, '销售Agent')

      const completedTools = await simulateExecuting([
        { name: 'CRM线索扫描 → 发现5条待跟进', status: 'running' },
        { name: '意向评分模型计算', status: 'running' },
        { name: '风险线索识别', status: 'running' },
      ], 1500, '销售Agent')

      addMessage({
        id: (Date.now() + 1).toString(), role: 'agent',
        content: '扫描了当前线索池，发现几个需要关注的情况：',
        timestamp: now(), executionFlow: completedTools,
        cards: [
          { type: 'alert', data: { level: 'urgent', title: '⚠️ 流失预警', message: `赵明辉（车展留资）已22天未联系，意向温度降至18°C，预计即将流失` } },
          { type: 'alert', data: { level: 'info', title: '新线索清洗完成', message: `陈思远（懂车帝询价）AI外呼确认：高意向，1个月内购车，关注智驾` } },
        ],
      })

      addMessage({
        id: (Date.now() + 2).toString(), role: 'agent',
        content: '要怎么处理？',
        timestamp: now(),
        quickActions: [
          { label: '查看线索优先级', action: 'sales_prioritize' },
          { label: '先处理流失预警', action: 'sales_alert' },
        ],
      })

      setLeadStep('prioritize')
      return
    }

    // Step 2: 线索优先级排序
    if (leadStep === 'prioritize') {
      await simulateThinking(600, '销售Agent')

      addMessage({
        id: (Date.now() + 1).toString(), role: 'agent',
        content: '按意向和紧急度排好序了，建议按这个顺序跟进：',
        timestamp: now(),
        cards: [{ type: 'lead_list', data: { leads: leads as unknown[] } }],
      })

      addMessage({
        id: (Date.now() + 2).toString(), role: 'agent',
        content: '点击线索可以查看详情和推荐话术。建议先处理陈思远（AI外呼刚确认高意向，趁热打铁）。',
        timestamp: now(),
      })

      setLeadStep('script')
      return
    }

    // Step 3: 话术生成
    if (leadStep === 'script') {
      // 根据用户输入判断是哪个线索
      if (text.includes('陈思远') || text.includes('L004')) {
        setSelectedLead(leads[3])
        await simulateThinking(800, '销售Agent')

        addMessage({
          id: (Date.now() + 1).toString(), role: 'agent',
          content: '陈思远的跟进方案：\n\nAI外呼关键信息：\n• 意向等级：5/5（高）\n• 购车时间：1个月内\n• 关注点：智驾、空间、续航\n• 竞品：在看理想L7\n• 原话：「如果智驾真的好用，X7优先考虑」',
          timestamp: now(),
          cards: [{ type: 'ai_call_result', data: aiCallResult as unknown as Record<string, unknown> }],
        })

        addMessage({
          id: (Date.now() + 2).toString(), role: 'agent',
          content: '推荐趁热打铁打电话，话术已生成。需要创建跟进任务吗？',
          timestamp: now(),
          quickActions: [
            { label: '创建跟进任务', action: 'sales_create_task' },
            { label: '查看其他线索', action: 'sales_other_lead' },
          ],
        })
        return
      }

      if (text.includes('赵明辉') || text.includes('L005') || text.includes('流失') || text.includes('预警')) {
        setSelectedLead(leads[4])
        await simulateThinking(800, '销售Agent')

        addMessage({
          id: (Date.now() + 1).toString(), role: 'agent',
          content: '赵明辉的流失预警分析：\n\n意向温度变化：\n5/18 车展留资 → 85°C\n5/20 电话未接 → 72°C\n5/25 微信未回 → 58°C\n6/5  持续降温 → 32°C\n6/11 预计流失线 → 18°C\n\n3次联系均未成功，但AI外呼刚接通，对方表示「之前一直忙没回，X7还是想看看」，有挽回机会。',
          timestamp: now(),
          cards: [{ type: 'lead_alert', data: leadAlert as unknown as Record<string, unknown> }],
        })

        const completedTools = await simulateExecuting([
          { name: 'AI外呼唤醒', status: 'running' },
        ], 1200, '销售Agent')

        addMessage({
          id: (Date.now() + 2).toString(), role: 'agent',
          content: 'AI外呼已完成，对方仍有兴趣。推荐话术：',
          timestamp: now(), executionFlow: completedTools,
          cards: [{ type: 'ai_call_result', data: aiCallResultForAlert as unknown as Record<string, unknown> }],
        })

        addMessage({
          id: (Date.now() + 3).toString(), role: 'agent',
          content: '建议尽快电话跟进，趁他还有印象。要创建跟进任务吗？',
          timestamp: now(),
          quickActions: [
            { label: '创建跟进任务', action: 'sales_create_task' },
            { label: '查看其他线索', action: 'sales_other_lead' },
          ],
        })
        return
      }

      if (text.includes('张伟') || text.includes('L001')) {
        setSelectedLead(leads[0])
        await simulateThinking(600, '销售Agent')

        addMessage({
          id: (Date.now() + 1).toString(), role: 'agent',
          content: '张伟的跟进方案：\n\n• 来源：抖音X7智驾视频留资\n• 意向：5/5（高）\n• 关注：智能驾驶、自动泊车\n• 竞品动态：2天前关注了问界M7\n• 之前电话未接通',
          timestamp: now(),
          cards: [{ type: 'followup_script', data: { leadId: 'L001', leadName: '张伟', scripts: followUpScripts.L001 } as unknown as Record<string, unknown> }],
        })

        addMessage({
          id: (Date.now() + 2).toString(), role: 'agent',
          content: '竞品关注是关键信号，建议用智驾对比来打动。要创建跟进任务吗？',
          timestamp: now(),
          quickActions: [
            { label: '创建跟进任务', action: 'sales_create_task' },
            { label: '查看其他线索', action: 'sales_other_lead' },
          ],
        })
        return
      }

      // 默认展示陈思远
      addMessage({ id: Date.now().toString(), role: 'user', content: text, timestamp: now() })
      await simulateThinking(600, '销售Agent')
      addMessage({
        id: (Date.now() + 1).toString(), role: 'agent',
        content: '你可以告诉我具体想跟进哪个线索，比如「陈思远」「赵明辉」「张伟」，我来生成针对性话术。',
        timestamp: now(),
      })
      return
    }

    // Step 4: 创建跟进任务
    if (leadStep === 'script' && (text.includes('创建') || text.includes('任务'))) {
      setLeadStep('execute')
      setLeadFollowUpCreated(true)
      await simulateThinking(500, '销售Agent')

      addMessage({
        id: (Date.now() + 1).toString(), role: 'agent',
        content: '跟进任务已创建：\n\n📋 任务：电话跟进陈思远\n📞 话术：已生成（见上方）\n⏰ 提醒：今天下午 14:00\n\n我会在提醒时间通知你。跟进完成后告诉我结果，我来更新CRM。',
        timestamp: now(),
        cards: [{ type: 'followup_task', data: { leadId: 'L004', leadName: '陈思远', channel: '电话', script: '趁热打铁，邀约周六智驾专场试驾', nextReminder: '今天 14:00', status: 'pending' } as unknown as Record<string, unknown> }],
      })

      addMessage({
        id: (Date.now() + 2).toString(), role: 'agent',
        content: '还有其他线索要处理吗？',
        timestamp: now(),
        quickActions: [
          { label: '继续跟进其他线索', action: 'sales_other_lead' },
          { label: '完成了', action: 'sales_done' },
        ],
      })
      return
    }

    // Step 5: 跟进结果反馈
    if (leadStep === 'execute') {
      if (text.includes('成功') || text.includes('约到') || text.includes('同意')) {
        await simulateThinking(500, '销售Agent')
        addMessage({
          id: (Date.now() + 1).toString(), role: 'agent',
          content: '太好了！已更新CRM：\n\n✅ 陈思远 → 已约周六试驾\n📅 6/14 10:00 智驾专场\n\n试驾后我会提醒你做回访。还有其他需要处理的吗？',
          timestamp: now(),
        })
        setLeadStep('track')
        return
      }
      if (text.includes('未接') || text.includes('没接') || text.includes('失败')) {
        await simulateThinking(500, '销售Agent')
        addMessage({
          id: (Date.now() + 1).toString(), role: 'agent',
          content: '已更新CRM：\n\n❌ 陈思远 → 电话未接通\n📋 已安排：明天上午10:00再试\n💬 备选：先发微信话术\n\n我会在明天提醒你重试。',
          timestamp: now(),
        })
        setLeadStep('track')
        return
      }
      await simulateThinking(500, '销售Agent')
      addMessage({
        id: (Date.now() + 1).toString(), role: 'agent',
        content: '好的，告诉我跟进结果，我来更新CRM并安排下一步。',
        timestamp: now(),
      })
      return
    }

    // 默认
    await simulateThinking(600, '销售Agent')
    addMessage({
      id: (Date.now() + 1).toString(), role: 'agent',
      content: '收到，我来处理。你可以告诉我要跟进哪个线索，或者让我扫描线索池。',
      timestamp: now(),
    })
  }, [leadStep, setLeadStep, addMessage, simulateThinking, simulateExecuting, setSelectedLead, setLeadFollowUpCreated])

  // ===== 卡片操作 =====

  // ===== 主发送逻辑 =====

  const handleSend = useCallback(async (text: string) => {
    addMessage({ id: Date.now().toString(), role: 'user', content: text, timestamp: now() })

    // ===== 营销流程 =====
    if (activeAgent === 'marketing') {
      // Step 0: 内容类型选择
      if (contentStep === 'category') {
        await simulateThinking(1200)

        const completedTools = await simulateExecuting([
          { name: '需求意图识别 → 内容类型分析', status: 'running' },
          { name: '场景适配分析', status: 'running' },
        ], 1500)

        addMessage({
          id: (Date.now() + 1).toString(), role: 'agent',
          content: '收到！根据你的需求，我为你整理了 3 种内容类型，请选择最适合的方案：',
          timestamp: now(), executionFlow: completedTools,
          cards: contentCategoryCards.map((cat) => ({
            type: 'content_category' as const,
            data: cat as unknown as Record<string, unknown>,
          })),
        })

        addMessage({
          id: (Date.now() + 2).toString(), role: 'agent',
          content: '选择内容类型后，我会根据你的需求继续生成内容方向。',
          timestamp: now(),
        })
        return
      }

      // Step 1: 方向选择
      if (contentStep === 'direction') {
        await simulateThinking(1200)

        const completedTools = await simulateExecuting([
          { name: 'X7智驾功能点提取 → 6项核心功能', status: 'running' },
          { name: '社媒智驾话题趋势分析', status: 'running' },
          { name: '生成内容方向', status: 'running' },
        ], 1500)

        addMessage({
          id: (Date.now() + 1).toString(), role: 'agent',
          content: '收到，帮你围绕星耀X7智能驾驶做内容。根据X7的智驾功能和当前社媒热点，给你 3 个内容方向：',
          timestamp: now(), executionFlow: completedTools,
          cards: directions.map((dir) => ({ type: 'direction' as const, data: dir as unknown as Record<string, unknown> })),
        })

        addMessage({
          id: (Date.now() + 2).toString(), role: 'agent',
          content: '选哪个方向？或者你想组合也行，比如 A+B 做一套。',
          timestamp: now(),
        })
        return
      }

      // Step 2-3: 大纲确认 → 内容生成
      if (contentStep === 'outline') {
        if (text.includes('OK') || text.includes('确认') || text.includes('生成') || text.includes('开始')) {
          setContentStep('generating')

          // 先显示进度卡
          addMessage({
            id: (Date.now() + 1).toString(), role: 'agent',
            content: '开始生成内容，预计需要1-2分钟...',
            timestamp: now(),
            cards: [{ type: 'progress', data: { items: [{ label: '抖音短视频脚本', progress: 30 }, { label: '小红书图文笔记', progress: 15 }] } as unknown as Record<string, unknown> }],
          })

          const completedTools = await simulateExecuting([
            { name: '素材检索 → 视频片段8段/官方图12张', status: 'running' },
            { name: '抖音：生成脚本文案', status: 'running' },
            { name: '抖音：AI视频剪辑中', status: 'running' },
            { name: '小红书：生成笔记文案', status: 'running' },
            { name: '小红书：AI生成配图中', status: 'running' },
          ], 3000)

          setContents(generatedContents)
          setContentStep('preview')

          addMessage({
            id: (Date.now() + 1).toString(), role: 'agent',
            content: '两个内容都生成好了：',
            timestamp: now(), executionFlow: completedTools,
            cards: generatedContents.map((c) => ({
              type: c.type === 'video' ? 'video_preview' as const : 'image_preview' as const,
              data: c as unknown as Record<string, unknown>,
            })),
          })

          addMessage({
            id: (Date.now() + 2).toString(), role: 'agent',
            content: '内容可以微调，也可以直接确认分发。',
            timestamp: now(),
            quickActions: [{ label: '确认并分发', action: 'confirm_preview' }, { label: '调整内容', action: 'adjust_content' }],
          })
          return
        }
        addMessage({ id: (Date.now() + 1).toString(), role: 'agent', content: '好的，已调整大纲。确认后我开始生成内容。', timestamp: now() })
        return
      }

      // Step 4: 预览确认 → 分发
      if (contentStep === 'preview') {
        if (text.includes('OK') || text.includes('确认') || text.includes('发布') || text.includes('分发')) {
          setContentStep('distribute')
          setDistribution(distribution)

          addMessage({
            id: (Date.now() + 1).toString(), role: 'agent',
            content: '两个内容已确认定稿。发布前确认一下分发配置：',
            timestamp: now(),
            cards: [{ type: 'distribution', data: distribution as unknown as Record<string, unknown> }],
          })

          addMessage({
            id: (Date.now() + 2).toString(), role: 'agent',
            content: '发布时间建议：\n• 抖音：工作日晚 19:00-21:00 是汽车内容流量高峰\n• 小红书：早 8:00-9:00 通勤时段打开率高\n\n需要调整时间吗？还是按建议时间定时发布？',
            timestamp: now(),
          })
          return
        }
        addMessage({ id: (Date.now() + 1).toString(), role: 'agent', content: '已更新内容。确认后我帮你配置发布。', timestamp: now() })
        return
      }

      // Step 5: 分发
      if (contentStep === 'distribute') {
        if (text.includes('定时') || text.includes('按建议')) { handleSchedulePublish(); return }
        if (text.includes('立即') || text.includes('马上')) { handlePublishNow(); return }
        addMessage({ id: (Date.now() + 1).toString(), role: 'agent', content: '请选择发布方式：定时发布还是立即发布？', timestamp: now() })
        return
      }
    }

    // ===== 销售流程 =====
    if (activeAgent === 'sales') {
      await handleSalesFlow(text)
      return
    }

    // ===== 运营流程 =====
    if (activeAgent === 'operations') {
      await simulateThinking(800, '运营Agent')
      const completedTools = await simulateExecuting([
        { name: '数据看板拉取', status: 'running' },
        { name: '异常指标检测', status: 'running' },
      ], 1200, '运营Agent')

      addMessage({
        id: (Date.now() + 1).toString(), role: 'agent',
        content: '运营数据已拉取，目前各指标运行正常。\n\n📊 今日概览：\n• 抖音视频播放量：12,345（↑18%）\n• 小红书笔记阅读量：8,901（↑12%）\n• 线索转化率：3.2%（持平）\n• 试驾预约：7单（↑25%）\n\n暂无异常指标，有新变化我会主动提醒。',
        timestamp: now(), executionFlow: completedTools,
      })
      return
    }

    // ===== 服务流程 =====
    if (activeAgent === 'service') {
      await simulateThinking(800, '服务Agent')
      addMessage({
        id: (Date.now() + 1).toString(), role: 'agent',
        content: '服务监控已启动。\n\n🔧 当前工单：\n• 待处理：3单\n• 处理中：5单\n• 今日完成：12单\n\n⚠️ 1条紧急工单：\n客户李女士反馈X7智驾系统升级后功能异常，已安排技术支持2小时内回电。\n\n需要我帮你处理什么？',
        timestamp: now(),
      })
      return
    }

    // ===== 默认 =====
    await simulateThinking(800)
    addMessage({ id: (Date.now() + 1).toString(), role: 'agent', content: '收到，我来处理。有什么其他需要随时告诉我。', timestamp: now() })
  }, [activeAgent, contentStep, leadStep, addMessage, simulateThinking, simulateExecuting, setContentStep, setContents, setDistribution, handleDirectionSelect, handleSchedulePublish, handlePublishNow, handleSalesFlow])

  const handleQuickPrompt = useCallback((prompt: string) => {
    useStore.setState({ inputValue: '' })
    handleSend(prompt)
  }, [handleSend])

  // ===== Quick Actions =====

  const handleQuickAction = useCallback((action: string) => {
    if (action === 'confirm_outline') {
      handleSend('确认大纲，开始生成')
    } else if (action === 'adjust_outline') {
      handleSend('调整大纲')
    } else if (action === 'confirm_preview') {
      handleSend('确认，开始分发')
    } else if (action === 'adjust_content') {
      handleSend('调整内容')
    } else if (action === 'sales_prioritize') {
      handleSalesFlow('查看线索优先级')
    } else if (action === 'sales_alert') {
      handleSalesFlow('处理流失预警')
    } else if (action === 'sales_create_task') {
      handleSalesFlow('创建跟进任务')
    } else if (action === 'sales_other_lead') {
      handleSalesFlow('查看其他线索')
    } else if (action === 'sales_done') {
      addMessage({ id: Date.now().toString(), role: 'agent', content: '好的，今天的销售跟进告一段落。有新线索或预警我会及时通知你。', timestamp: now() })
    }
  }, [handleSend, handleSalesFlow, addMessage])

  // ===== 卡片操作 =====

  const handleCardAction = useCallback((card: Card, action: string) => {
    // 内容类型选择
    if (card.type === 'content_category' && action === 'select') {
      const categoryData = card.data as { category: ContentCategory }
      const category = categoryData.category
      setSelectedCategory(category)
      setContentStep('direction')

      addMessage({
        id: Date.now().toString(), role: 'user',
        content: `选择${category === 'text' ? '文本' : category === 'image' ? '图片' : '视频'}内容`,
        timestamp: now(),
      })

      // 模拟选择后进入方向选择步骤
      setTimeout(() => {
        // 触发 direction 步骤的处理逻辑
        const categoryLabels: Record<ContentCategory, string> = {
          text: '文本内容',
          image: '图片内容',
          video: '视频内容',
        }
        addMessage({
          id: (Date.now() + 1).toString(), role: 'agent',
          content: `好的，围绕${categoryLabels[category]}内容来规划。根据X7的智驾功能和当前社媒热点，给你 3 个内容方向：`,
          timestamp: now(),
          cards: directions.map((dir) => ({ type: 'direction' as const, data: dir as unknown as Record<string, unknown> })),
        })

        addMessage({
          id: (Date.now() + 2).toString(), role: 'agent',
          content: '选哪个方向？或者你想组合也行，比如 A+B 做一套。',
          timestamp: now(),
        })
      }, 300)
      return
    }

    // 方向选择
    if (card.type === 'direction' && action === 'select') {
      const dirData = card.data as { id: string }
      const dir = directions.find((d) => d.id === dirData.id)
      if (dir) handleDirectionSelect(dir)
    }
    // 大纲确认
    if (card.type === 'outline' && action === 'confirm_outline') {
      handleSend('确认大纲，开始生成')
    }
    if (card.type === 'outline' && action === 'adjust_outline') {
      handleSend('调整大纲')
    }
    // 内容预览确认并分发
    if ((card.type === 'video_preview' || card.type === 'image_preview') && action === 'confirm_preview') {
      handleSend('确认并分发')
    }
    // 分发操作
    if (card.type === 'distribution' && action === 'schedule') handleSchedulePublish()
    if (card.type === 'distribution' && action === 'publish_now') handlePublishNow()
  }, [handleDirectionSelect, handleSchedulePublish, handlePublishNow, handleSend])

  // ===== ContextPanel 回调 =====

  const handleConfirmOutline = useCallback(() => {
    handleSend('确认大纲，开始生成')
  }, [handleSend])

  const handleConfirmPreview = useCallback(() => {
    handleSend('确认并分发')
  }, [handleSend])

  return (
    <AppLayout onQuickPrompt={handleQuickPrompt} onConfirmOutline={handleConfirmOutline} onConfirmPreview={handleConfirmPreview}>
      <AgentStatus />
      <MessageList onCardAction={handleCardAction} onQuickPrompt={handleQuickPrompt} onQuickAction={handleQuickAction} />
      <ChatInput onSend={handleSend} />
    </AppLayout>
  )
}

export default App
