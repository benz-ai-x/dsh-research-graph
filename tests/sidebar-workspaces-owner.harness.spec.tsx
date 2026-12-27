// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ComponentProps } from 'react'
import { SidebarRoot } from '../src/client/sidebar/SidebarRoot.tsx'
import type { SidebarSectionOwnerProps } from '../src/client/sidebar/contract/slots.ts'

afterEach(cleanup)

describe('Sidebar Workspace owner', () => {
  it('passes collapsed and wide state to the Workspace browser', () => {
    const owners: SidebarSectionOwnerProps[] = []
    const props = {
      collapsed: true,
      width: 280,
      drawer: false,
      animating: false,
      startSession: vi.fn(),
      toggleSidebar: vi.fn(),
      selectPanel: vi.fn(),
      setPinned: vi.fn(),
      trackEntryClick: vi.fn(),
      usePanels: selector => selector([]),
      useEntryPins: selector => selector([]),
      useEntryActions: selector => selector(false),
      useShortcuts: selector => selector([]),
      usePanelInfo: selector => selector({ activePanelId: null }),
      t: (key: string) => key,
      renderSlot: (name, owner) => {
        if (name === 'sidebar.workspaces') owners.push(owner)
        return null
      },
    } as ComponentProps<typeof SidebarRoot>
    render(<SidebarRoot {...props} />)

    expect(owners).toHaveLength(1)
    expect(owners[0]).toMatchObject({ collapsed: true, wide: false })
  })
})
