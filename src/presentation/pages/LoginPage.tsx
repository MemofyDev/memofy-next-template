'use client';

import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Center} from '@astryxdesign/core/Center';
import {VStack} from '@astryxdesign/core/Stack';
import {Heading, Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {useRouter} from 'next/navigation';
import {useEffect, useState, type FormEvent} from 'react';
import {useServices} from '@/presentation/services';
import {useSession} from '@/presentation/session';

export function LoginPage() {
  const {auth} = useServices();
  const {user, setUser} = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  useEffect(() => {
    if (user) router.replace('/');
  }, [user, router]);

  if (user) return null;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      setUser(await auth.signIn(email, password));
    } catch (e) {
      setError((e as Error).message);
      setIsLoading(false);
    }
  };

  return (
    <Center axis="both" minHeight="100dvh" padding={6}>
      <Card width="100%" maxWidth={400} padding={8}>
        <VStack as="form" gap={4} onSubmit={submit}>
          <VStack gap={1}>
            <Heading level={1}>Masuk</Heading>
            <Text color="secondary">Gunakan akun yang diberikan admin.</Text>
          </VStack>
          {error && <Banner status="error" title={error} container="card" />}
          <TextInput label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} />
          <TextInput label="Kata sandi" type="password" autoComplete="current-password" value={password} onChange={setPassword} />
          <Button type="submit" label="Masuk" variant="primary" isLoading={isLoading} />
        </VStack>
      </Card>
    </Center>
  );
}
