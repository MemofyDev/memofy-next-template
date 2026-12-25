'use client';

import {HStack} from '@astryxdesign/core/Stack';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import {Text} from '@astryxdesign/core/Text';
import type {ArticleStatus} from '@/domain/article';
import {STATUS_LABEL} from '@/presentation/components/statusLabel';

export function ArticleStatusLabel({status}: {status: ArticleStatus}) {
  return (
    <HStack gap={2} vAlign="center">
      <StatusDot variant={status === 'published' ? 'success' : 'neutral'} label={STATUS_LABEL[status]} />
      <Text>{STATUS_LABEL[status]}</Text>
    </HStack>
  );
}
