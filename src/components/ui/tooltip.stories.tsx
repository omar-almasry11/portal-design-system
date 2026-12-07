import type { SVGProps } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Button } from './button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip'

const meta = {
  title: 'Overlay/Tooltip',
  component: Tooltip,
  subcomponents: { TooltipProvider, TooltipTrigger, TooltipContent },
  parameters: {
    docs: {
      description: {
        component: `A short text label that appears beside a control on hover or keyboard focus, built on the Radix
Tooltip. It needs a \`TooltipProvider\` above it. No portal page uses it yet.

**Use it for** a few words that explain an icon-only control.

**Don't use it for** links, buttons or longer content (use \`Popover\`), a preview of a linked page
(use \`HoverCard\`), or instructions a reader must see, which belong in visible text.

**Accessibility** Radix opens it when the trigger is hovered or focused and closes it on Escape.
The text is exposed as the trigger's description, not its name, so an icon-only trigger still
needs an \`aria-label\`. It must not hold the only copy of anything important.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Tooltip>

export default meta
type Story = StoryObj<typeof meta>

function QuestionIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="32"
      height="32"
      fill="currentColor"
      viewBox="0 0 256 256"
      aria-hidden="true"
      {...props}
    >
      <path d="M192,96c0,28.51-24.47,52.11-56,55.56V160a8,8,0,0,1-16,0V144a8,8,0,0,1,8-8c26.47,0,48-17.94,48-40s-21.53-40-48-40S80,73.94,80,96a8,8,0,0,1-16,0c0-30.88,28.71-56,64-56S192,65.12,192,96Zm-64,96a16,16,0,1,0,16,16A16,16,0,0,0,128,192Z" />
    </svg>
  )
}

export const Default: Story = {
  render: () => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="secondary" size="icon-sm" className="size-6" aria-label="Help">
            <QuestionIcon />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Helpful hint</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ),
}
