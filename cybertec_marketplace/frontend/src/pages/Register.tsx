import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../services/api';
import Spinner from '../components/Spinner';

function apenasNumeros(v: string) {
  return v.replace(/\D/g, '');
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);

    const cpfLimpo = apenasNumeros(cpf);
    const telefoneLimpo = apenasNumeros(telefone);

    if (cpfLimpo.length !== 11) {
      setErro('Digite um CPF válido com 11 números.');
      return;
    }
    if (telefoneLimpo.length < 10) {
      setErro('Digite um telefone válido com DDD.');
      return;
    }
    if (senha.length < 6) {
      setErro('A senha precisa ter pelo menos 6 caracteres.');
      return;
    }

    setCarregando(true);
    try {
      await register({ nome, email, cpf: cpfLimpo, telefone: telefoneLimpo, senha });
      navigate('/', { replace: true });
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : 'Não foi possível criar sua conta agora.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="font-display text-2xl font-bold text-ink">Criar sua conta</h1>
      <p className="mt-1 text-sm text-muted">Leva menos de um minuto.</p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink">Nome completo</span>
          <input
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Seu nome"
            className="rounded-lg border border-line px-3.5 py-2.5 text-sm focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink">E-mail</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@email.com"
            className="rounded-lg border border-line px-3.5 py-2.5 text-sm focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink">CPF</span>
            <input
              required
              value={cpf}
              onChange={(e) => setCpf(e.target.value)}
              placeholder="000.000.000-00"
              className="rounded-lg border border-line px-3.5 py-2.5 text-sm focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink">Telefone</span>
            <input
              required
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              placeholder="(11) 99999-9999"
              className="rounded-lg border border-line px-3.5 py-2.5 text-sm focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink">Senha</span>
          <input
            type="password"
            required
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            className="rounded-lg border border-line px-3.5 py-2.5 text-sm focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20"
          />
        </label>

        {erro && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>
        )}

        <button
          type="submit"
          disabled={carregando}
          className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-rust py-2.5 text-sm font-semibold text-white transition hover:bg-rust-dark disabled:opacity-60"
        >
          {carregando && <Spinner />}
          Criar conta
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Já tem conta?{' '}
        <Link to="/entrar" className="font-medium text-moss hover:underline">
          Entrar
        </Link>
      </p>
    </div>
  );
}
