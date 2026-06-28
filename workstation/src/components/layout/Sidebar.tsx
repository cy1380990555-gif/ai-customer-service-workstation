import React from 'react'
import { Home, Megaphone, Settings2, TrendingUp, HeadphonesIcon, BarChart3, Settings, Plus, HelpCircle, Bot, ChevronRight } from 'lucide-react'
import { useStore } from '@/store/useStore'

const navItems = [
  { icon: Home, label: '首页', id: 'home', agent: 'marketing' as const },
  { icon: Megaphone, label: '营销', id: 'marketing', agent: 'marketing' as const, sub: ['内容生产', '活动管理', '数据看板'] },
  { icon: Settings2, label: '运营', id: 'operations', agent: 'operations' as const },
  { icon: TrendingUp, label: '销售', id: 'sales', agent: 'sales' as const },
  { icon: HeadphonesIcon, label: '服务', id: 'service', agent: 'service' as const },
  { icon: BarChart3, label: '数据', id: 'data', agent: 'operations' as const },
]

export function Sidebar() {
  const { sidebarCollapsed, activeAgent, setActiveAgent } = useStore()
  const [expandedNav, setExpandedNav] = React.useState('marketing')

  const handleNavClick = (id: string, agent: 'marketing' | 'sales' | 'operations' | 'service') => {
    if (id === 'home' || id === 'data') return
    setActiveAgent(agent)
  }

  return (
    <aside className={`${sidebarCollapsed ? 'w-16' : 'w-60'} h-full flex flex-col border-r border-sidebar-border bg-sidebar-bg transition-all duration-200 flex-shrink-0`}>
      <div className="px-5 pt-6 pb-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded bg-primary flex items-center justify-center flex-shrink-0">
          <Bot size={16} className="text-text-inverse" />
        </div>
        {!sidebarCollapsed && <h1 className="text-sm font-semibold text-text-primary">Workbench</h1>}
      </div>

      <nav className="flex-1 px-2 space-y-0.5">
        {navItems.map((item) => {
          const isActive = activeAgent === item.agent && item.id !== 'home' && item.id !== 'data'
          const isExpanded = expandedNav === item.id
          return (
            <div key={item.id}>
              <button
                onClick={() => { handleNavClick(item.id, item.agent); if (item.sub) setExpandedNav(isExpanded ? '' : item.id) }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded transition-all duration-150 ${
                  isActive ? 'bg-sidebar-active text-sidebar-active-text font-medium' : 'text-text-secondary hover:bg-sidebar-hover hover:text-text-primary'
                }`}
              >
                <item.icon size={16} strokeWidth={isActive ? 2 : 1.5} />
                {!sidebarCollapsed && (
                  <>
                    <span className="text-sm flex-1 text-left">{item.label}</span>
                    {item.sub && <ChevronRight size={12} className={`text-text-tertiary transition-transform ${isExpanded ? 'rotate-90' : ''}`} />}
                  </>
                )}
              </button>
              {!sidebarCollapsed && item.sub && isExpanded && (
                <div className="ml-5 pl-3 border-l border-border space-y-0.5 mt-0.5 mb-0.5">
                  {item.sub.map((sub, i) => (
                    <button key={sub} className={`w-full text-left py-1.5 px-2 rounded text-[13px] transition-colors ${
                      i === 0 ? 'text-primary font-medium' : 'text-text-tertiary hover:text-text-primary hover:bg-sidebar-hover'
                    }`}>
                      {sub}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      <div className="border-t border-border pt-4 px-2 pb-4 space-y-1">
        {!sidebarCollapsed && (
          <button className="w-full bg-primary text-text-inverse py-1.5 rounded font-medium flex items-center justify-center gap-1.5 mb-2 hover:bg-primary-hover transition-all text-sm h-8">
            <Plus size={14} />
            新建营销活动
          </button>
        )}
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded hover:bg-sidebar-hover transition-colors text-text-secondary">
          <Settings size={16} strokeWidth={1.5} />
          {!sidebarCollapsed && <span className="text-sm">设置</span>}
        </button>
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded hover:bg-sidebar-hover transition-colors text-text-secondary">
          <HelpCircle size={16} strokeWidth={1.5} />
          {!sidebarCollapsed && <span className="text-sm">帮助</span>}
        </button>
        <div className="flex items-center gap-3 mt-2 p-2 rounded hover:bg-sidebar-hover">
          <div className="w-8 h-8 rounded-full bg-primary-light flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-medium text-primary">王</span>
          </div>
          {!sidebarCollapsed && (
            <div className="overflow-hidden min-w-0">
              <p className="font-medium text-text-primary truncate text-sm">王磊</p>
              <p className="text-xs text-text-tertiary truncate">Marketing Pro</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
