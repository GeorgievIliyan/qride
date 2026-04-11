'use client';

import { useActionState } from 'react';
import { Car, Lock, User, AlertCircle, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

// Stub — replace with your real server action import:
// import { authenticate } from '@/app/lib/actions';
async function authenticate(_prev: string | undefined, formData: FormData): Promise<string | undefined> {
  const username = formData.get('username');
  const password = formData.get('password');
  if (!username || !password) return 'Моля, попълнете всички полета.';
  return undefined;
}

function SubmitButton() {
  return (
    <Button
      type="submit"
      className="w-full h-11 text-base font-semibold gap-2 cursor-pointer"
    >
      Влез в профила
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Button>
  );
}

export default function LoginPage() {
  const [errorMessage, dispatch] = useActionState(authenticate, undefined);

  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12">

      {/* brand header */}
      <div className="mb-8 flex flex-col items-center gap-3">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 shadow-sm">
          <Car className="h-7 w-7 text-primary" aria-hidden="true" />
        </span>
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight text-foreground text-balance">
            Проверка на автомобил
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Влезте, за да продължите
          </p>
        </div>
      </div>

      {/* login card */}
      <Card className="w-full max-w-sm shadow-md">
        <CardHeader className="pb-2 pt-6 px-6">
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Вход в системата
          </p>
        </CardHeader>

        <CardContent className="px-6 pb-6">
          <form action={dispatch} className="flex flex-col gap-5" noValidate>

            {/* username field card */}
            <Card className="bg-secondary/40 border-border shadow-none">
              <CardContent className="flex items-center gap-3 px-4 py-0 h-14">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <User className="h-4 w-4 text-primary" aria-hidden="true" />
                </span>
                <div className="flex flex-col flex-1 min-w-0 justify-center gap-0.5">
                  <Label
                    htmlFor="username"
                    className="text-[0.7rem] font-medium text-muted-foreground uppercase tracking-wide leading-none cursor-pointer"
                  >
                    Потребителско име
                  </Label>
                  <Input
                    id="username"
                    name="username"
                    type="text"
                    required
                    autoComplete="username"
                    placeholder="Въведете потребителско име"
                    className="h-auto border-0 bg-transparent p-0 text-[0.9rem] font-medium placeholder:text-muted-foreground/50 focus-visible:ring-0 shadow-none"
                  />
                </div>
              </CardContent>
            </Card>

            {/* password field card */}
            <Card className="bg-secondary/40 border-border shadow-none">
              <CardContent className="flex items-center gap-3 px-4 py-0 h-14">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
                </span>
                <div className="flex flex-col flex-1 min-w-0 justify-center gap-0.5">
                  <Label
                    htmlFor="password"
                    className="text-[0.7rem] font-medium text-muted-foreground uppercase tracking-wide leading-none cursor-pointer"
                  >
                    Парола
                  </Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    required
                    autoComplete="current-password"
                    placeholder="Въведете парола"
                    className="h-auto border-0 bg-transparent p-0 text-[0.9rem] font-medium placeholder:text-muted-foreground/50 focus-visible:ring-0 shadow-none"
                  />
                </div>
              </CardContent>
            </Card>

            {/* error message */}
            {errorMessage && (
              <Card className="border-destructive/30 bg-destructive/5 shadow-none">
                <CardContent className="flex items-center gap-3 px-4 py-3">
                  <AlertCircle className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
                  <p className="text-sm text-destructive leading-snug">{errorMessage}</p>
                </CardContent>
              </Card>
            )}

            <SubmitButton />

          </form>
        </CardContent>
      </Card>

      {/* footer note */}
      <p className="mt-6 text-xs text-muted-foreground text-center">
        Проблем с достъпа?{' '}
        <a href="mailto:support@example.com" className="text-primary underline underline-offset-2 hover:opacity-80 transition-opacity">
          Свържете се с нас
        </a>
      </p>

    </main>
  );
}
