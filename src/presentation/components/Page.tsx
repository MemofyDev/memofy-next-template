'use client';

import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Text';
import type {ReactNode} from 'react';

interface Props {
  title: string;
  actions?: ReactNode;
  contentWidth?: number;
  children: ReactNode;
}

export function Page({title, actions, contentWidth, children}: Props) {
  return (
    <Layout
      height="fill"
      contentWidth={contentWidth}
      content={
        <LayoutContent padding={6}>
          <VStack gap={5}>
            <HStack hAlign="between" vAlign="center" gap={3} wrap="wrap">
              <Heading level={1}>{title}</Heading>
              {actions}
            </HStack>
            {children}
          </VStack>
        </LayoutContent>
      }
    />
  );
}
