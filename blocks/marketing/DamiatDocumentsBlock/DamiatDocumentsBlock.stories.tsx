import type { Meta, StoryObj } from '@storybook/react';
import { DamiatDocumentsBlock } from './DamiatDocumentsBlock';
import { marketingBlockParameters } from '../../_shared/blockStoryViewports';
import { damiatDocumentsContent } from '../damiatLandingFixtures';

const meta: Meta<typeof DamiatDocumentsBlock> = {
  title: 'Blocks/DAMIAT/DamiatDocumentsBlock',
  component: DamiatDocumentsBlock,
  parameters: marketingBlockParameters,
};
export default meta;

type Story = StoryObj<typeof DamiatDocumentsBlock>;

export const Default: Story = {
  args: damiatDocumentsContent,
};
