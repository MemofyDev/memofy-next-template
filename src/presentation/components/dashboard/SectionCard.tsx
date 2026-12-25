'use client';

import {Card} from '@astryxdesign/core/Card';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Text';
import type {ReactNode} from 'react';

export function SectionCard({title, action, children}: {title: string; action?: ReactNode; children: ReactNode}) {
  return (
    <Card padding={4}>
      <VStack gap={4}>
        <HStack hAlign="between" vAlign="center" gap={3} wrap="wrap">
          <Heading level={2}>{title}</Heading>
          {action}
        </HStack>
        {children}
      </VStack>
    </Card>
  );
}
