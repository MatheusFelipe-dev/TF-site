import { ArrowRight, CheckCircle2, ClipboardList, CreditCard, Clock, MapPin, ShieldCheck, Unlock, UserCheck } from 'lucide-react';
import { PublicHeader } from '../../components/Navigation';
import { ButtonLink } from '../../components/Button';
import { Card, SectionTitle, Skeleton } from '../../components/ui';
import { Footer, ProgramSummary } from '../../components/Brand';
import { useAsync } from '../../hooks/useAsync';
import { programService } from '../../services/programService';

const STEPS = [
  { icon: ClipboardList, title: 'Quiz de 2 minutos', text: 'Você conta seu objetivo, rotina e onde prefere treinar. Recebe uma recomendação de programa.' },
  { icon: CreditCard, title: 'Assinatura transparente', text: 'Valores, renovação e cancelamento claros. Direito de arrependimento de 7 dias.' },
  { icon: ShieldCheck, title: 'Anamnese segura', text: 'Um questionário de saúde protegido. Se algo pedir atenção, um profissional CREF revisa.' },
  { icon: Unlock, title: 'Treino liberado', text: 'Sessões guiadas com vídeo, alternativas de exercício e registro da sua evolução.' },
];

export default function LandingPage() {
  const { data: programs, loading } = useAsync(() => programService.listPrograms());

  return (
    <>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-gold focus:px-4 focus:py-2 focus:text-ink">
        Pular para o conteúdo
      </a>
      <PublicHeader />
      <main id="conteudo" className="flex flex-1 flex-col">
        {/* HERO */}
        <section className="relative overflow-hidden px-5 pb-12 pt-10">
          <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-gold/20 blur-3xl" aria-hidden />
          <div className="pointer-events-none absolute -left-32 top-40 size-64 rounded-full bg-gold/10 blur-3xl" aria-hidden />
          <div className="relative animate-fade-up">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Treinamento feminino por assinatura
            </p>
            <h1 className="text-[2.35rem] font-bold leading-[1.08] tracking-tight text-ivory">
              Sua força.
              <br />
              Seu ritmo.
              <br />
              <span className="text-gradient-gold">Sua transformação.</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted">
              Treinos de <strong className="text-ivory">15 a 40 minutos</strong> em casa, na academia ou no condomínio — com progressão clara e
              orientação de profissionais de Educação Física.
            </p>
            <div className="mt-8 flex flex-col gap-3">
              <ButtonLink to="/quiz" full icon={<ArrowRight className="size-5 order-last" aria-hidden />}>
                Descobrir meu programa
              </ButtonLink>
              <ButtonLink to="/login" variant="ghost" full size="md">
                Já sou assinante
              </ButtonLink>
            </div>
            <ul className="mt-8 grid grid-cols-3 gap-2 text-center">
              {[
                { icon: Clock, label: '15–40 min' },
                { icon: MapPin, label: 'Casa, academia ou condomínio' },
                { icon: UserCheck, label: 'Orientação CREF' },
              ].map(({ icon: Icon, label }) => (
                <li key={label} className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-surface/70 px-2 py-3">
                  <Icon className="size-5 text-gold" aria-hidden />
                  <span className="text-[11px] font-semibold leading-tight text-ivory/90">{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* PROGRAMAS */}
        <section className="px-5 py-10" aria-labelledby="programas-title">
          <div id="programas-title">
            <SectionTitle eyebrow="Programas" title="Quatro caminhos, um método">
              Cada programa tem duração definida e progressão semanal. O quiz indica o ponto de partida ideal para você.
            </SectionTitle>
          </div>
          <div className="flex flex-col gap-3">
            {loading || !programs
              ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-36" />)
              : programs.map((p, i) => (
                  <Card key={p.id} className="animate-fade-up transition-colors hover:border-gold/40" style={{ animationDelay: `${i * 70}ms` }}>
                    <ProgramSummary program={p} />
                  </Card>
                ))}
          </div>
        </section>

        {/* COMO FUNCIONA */}
        <section className="px-5 py-10" aria-labelledby="como-title">
          <div id="como-title">
            <SectionTitle eyebrow="Transparência" title="Como funciona">
              Sem letras miúdas. Você sabe exatamente cada etapa antes de começar.
            </SectionTitle>
          </div>
          <ol className="relative flex flex-col gap-4">
            <span className="absolute bottom-6 left-6 top-6 w-px bg-gradient-to-b from-gold/60 to-line" aria-hidden />
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative flex gap-4">
                <span className="z-10 grid size-12 shrink-0 place-items-center rounded-2xl border border-gold/40 bg-ink text-gold">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="pt-1">
                  <p className="text-xs font-semibold uppercase tracking-widest text-gold">Etapa {i + 1}</p>
                  <h3 className="mt-0.5 font-bold text-ivory">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* COMPROMISSOS */}
        <section className="px-5 py-6">
          <Card tone="gold">
            <h2 className="text-lg font-bold text-ivory">Nosso compromisso com você</h2>
            <ul className="mt-4 flex flex-col gap-3 text-sm text-muted">
              {[
                'Sem promessas milagrosas: resultados dependem de constância, sono, alimentação e individualidade.',
                'Sem cronômetros falsos ou pressão para comprar.',
                'Cancelamento simples, direto na sua conta.',
                'Seus dados de saúde protegidos conforme a LGPD.',
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </Card>
        </section>

        <section className="px-5 pb-14 pt-8 text-center">
          <h2 className="text-2xl font-bold text-ivory">Pronta para começar no seu ritmo?</h2>
          <p className="mt-2 text-sm text-muted">Leva cerca de 2 minutos e não exige cadastro.</p>
          <ButtonLink to="/quiz" full className="mt-6">
            Descobrir meu programa
          </ButtonLink>
        </section>

        <Footer />
      </main>
    </>
  );
}
