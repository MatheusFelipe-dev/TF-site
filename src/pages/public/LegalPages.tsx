import { Link } from 'react-router-dom';
import { TopBar } from '../../components/Navigation';
import { ButtonLink } from '../../components/Button';
import { Logo } from '../../components/Logo';

function LegalPage({ title, sections }: { title: string; sections: Array<{ h: string; p: string }> }) {
  return (
    <>
      <TopBar title={title} />
      <main id="conteudo" className="flex-1 px-5 py-6">
        <p className="rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm text-ivory">
          Documento demonstrativo do protótipo. O texto final será validado juridicamente antes do lançamento.
        </p>
        <div className="mt-6 flex flex-col gap-6">
          {sections.map((s) => (
            <section key={s.h}>
              <h2 className="text-base font-bold text-ivory">{s.h}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.p}</p>
            </section>
          ))}
        </div>
      </main>
    </>
  );
}

export function TermsPage() {
  return (
    <LegalPage
      title="Termos de Uso"
      sections={[
        { h: '1. Quem pode usar', p: 'A plataforma TEAM FOGAÇA / FITNESS é exclusiva para pessoas maiores de 18 anos.' },
        { h: '2. Natureza do serviço', p: 'Oferecemos programas de treino com orientação de profissionais de Educação Física registrados no CREF. O serviço não substitui avaliação, diagnóstico ou tratamento médico.' },
        { h: '3. Assinatura e renovação', p: 'Os planos Mensal, Trimestral e Anual são renovados automaticamente ao fim de cada período, pelo mesmo valor, até que você cancele na sua conta.' },
        { h: '4. Cancelamento e arrependimento', p: 'Você pode cancelar a qualquer momento em Perfil > Gerenciar assinatura. Em até 7 dias da contratação, você tem direito ao reembolso integral (art. 49 do Código de Defesa do Consumidor).' },
        { h: '5. Anamnese', p: 'A liberação dos treinos depende do preenchimento da anamnese. Respostas que indiquem atenção à saúde são revisadas por profissional antes da liberação.' },
      ]}
    />
  );
}

export function PrivacyPage() {
  return (
    <LegalPage
      title="Política de Privacidade"
      sections={[
        { h: 'Dados que coletamos', p: 'Dados de cadastro (nome, e-mail), dados da assinatura e, mediante consentimento específico, dados de saúde da anamnese (dados sensíveis, art. 11 da LGPD).' },
        { h: 'Para que usamos', p: 'Para recomendar e liberar seu programa com segurança, operar a assinatura e, se você autorizar, enviar lembretes e comunicações.' },
        { h: 'Analytics', p: 'Medimos apenas eventos técnicos (ex.: etapa do quiz concluída) sem respostas pessoais ou dados de saúde.' },
        { h: 'Quem acessa seus dados de saúde', p: 'Somente o profissional de Educação Física responsável pela revisão da sua anamnese.' },
        { h: 'Seus direitos', p: 'Você pode acessar, corrigir, revogar consentimentos e solicitar a exclusão dos seus dados a qualquer momento pelo suporte.' },
      ]}
    />
  );
}

export function NotFoundPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
      <Logo size={64} />
      <div>
        <h1 className="text-2xl font-bold text-ivory">Página não encontrada</h1>
        <p className="mt-2 text-sm text-muted">O endereço pode ter mudado. Vamos voltar ao início?</p>
      </div>
      <ButtonLink to="/" full>
        Voltar ao início
      </ButtonLink>
      <Link to="/login" className="text-sm font-semibold text-gold underline-offset-4 hover:underline">
        Ir para o login
      </Link>
    </main>
  );
}
