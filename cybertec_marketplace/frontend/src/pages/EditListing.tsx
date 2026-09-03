import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError, api } from '../services/api';
import { CATEGORIAS, CONDICOES, MARCAS, type ListingDetail } from '../types';
import { formatCondicao } from '../utils/format';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';

export default function EditListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [detalhe, setDetalhe] = useState<ListingDetail | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [form, setForm] = useState({ titulo: '', descricao: '', preco: '', condicao: 'seminovo', categoria_id: 1, brand_id: 1, localizacao: '' });

  useEffect(() => {
    if (!id) return;
    api.get<ListingDetail>(`/listings/${id}`)
      .then((res) => {
        setDetalhe(res);
        const l = res.listing;
        setForm({
          titulo: l.titulo,
          descricao: l.descricao || '',
          preco: String(l.preco),
          condicao: l.condicao || 'seminovo',
          categoria_id: l.categoria_id,
          brand_id: l.brand_id,
          localizacao: l.localizacao || '',
        });
      })
      .catch(() => setErro('Não foi possível carregar este anúncio.'))
      .finally(() => setCarregando(false));
  }, [id]);

  if (carregando) return <div className="flex min-h-[50vh] items-center justify-center text-muted"><Spinner className="h-6 w-6" /></div>;

  if (!detalhe || detalhe.listing.vendedor_id !== user?.id) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-ink">Você só pode editar os seus próprios anúncios.</p>
        <Link to="/meus-anuncios" className="mt-3 inline-block text-sm font-medium text-moss hover:underline">Voltar aos meus anúncios</Link>
      </div>
    );
  }

  const atualizar = (campo: keyof typeof form, valor: string | number) => setForm((atual) => ({ ...atual, [campo]: valor }));

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    if (form.titulo.trim().length < 10) return setErro('O título precisa ter pelo menos 10 caracteres.');
    if (form.descricao.trim().length < 20) return setErro('A descrição precisa ter pelo menos 20 caracteres.');
    const preco = Number(form.preco.replace(',', '.'));
    if (!preco || preco <= 0) return setErro('Informe um preço válido.');
    if (!form.localizacao.trim()) return setErro('Informe a cidade e o estado.');

    setSalvando(true);
    try {
      await api.put(`/listings/${id}`, { ...form, titulo: form.titulo.trim(), descricao: form.descricao.trim(), localizacao: form.localizacao.trim(), preco });
      navigate(`/anuncio/${id}`);
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : 'Não foi possível salvar as alterações.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-moss">Meus produtos</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink">Editar anúncio</h1>
        <p className="mt-2 text-sm text-muted">Atualize as informações que os compradores veem no seu produto.</p>
      </div>
      <form onSubmit={salvar} className="space-y-6 rounded-xl border border-line bg-surface p-6 shadow-sm">
        <label className="flex flex-col gap-2"><span className="text-sm font-medium text-ink">Título</span><input value={form.titulo} onChange={(e) => atualizar('titulo', e.target.value)} className="rounded-lg border border-line bg-paper px-4 py-3 text-sm focus:border-moss focus:outline-none" /></label>
        <label className="flex flex-col gap-2"><span className="text-sm font-medium text-ink">Descrição</span><textarea rows={6} value={form.descricao} onChange={(e) => atualizar('descricao', e.target.value)} className="resize-none rounded-lg border border-line bg-paper px-4 py-3 text-sm focus:border-moss focus:outline-none" /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2"><span className="text-sm font-medium text-ink">Preço (R$)</span><input inputMode="decimal" value={form.preco} onChange={(e) => atualizar('preco', e.target.value)} className="rounded-lg border border-line bg-paper px-4 py-3 text-sm focus:border-moss focus:outline-none" /></label>
          <label className="flex flex-col gap-2"><span className="text-sm font-medium text-ink">Condição</span><select value={form.condicao} onChange={(e) => atualizar('condicao', e.target.value)} className="rounded-lg border border-line bg-paper px-4 py-3 text-sm focus:border-moss focus:outline-none">{CONDICOES.map((condicao) => <option key={condicao} value={condicao}>{formatCondicao(condicao)}</option>)}</select></label>
          <label className="flex flex-col gap-2"><span className="text-sm font-medium text-ink">Categoria</span><select value={form.categoria_id} onChange={(e) => atualizar('categoria_id', Number(e.target.value))} className="rounded-lg border border-line bg-paper px-4 py-3 text-sm focus:border-moss focus:outline-none">{CATEGORIAS.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>
          <label className="flex flex-col gap-2"><span className="text-sm font-medium text-ink">Marca</span><select value={form.brand_id} onChange={(e) => atualizar('brand_id', Number(e.target.value))} className="rounded-lg border border-line bg-paper px-4 py-3 text-sm focus:border-moss focus:outline-none">{MARCAS.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}</select></label>
        </div>
        <label className="flex flex-col gap-2"><span className="text-sm font-medium text-ink">Cidade - UF</span><input value={form.localizacao} onChange={(e) => atualizar('localizacao', e.target.value)} className="rounded-lg border border-line bg-paper px-4 py-3 text-sm focus:border-moss focus:outline-none" /></label>
        {erro && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-rust-dark">{erro}</p>}
        <div className="flex justify-end gap-3"><Link to={`/anuncio/${id}`} className="rounded-lg px-4 py-2.5 text-sm font-semibold text-muted hover:bg-paper">Cancelar</Link><button disabled={salvando} className="flex items-center gap-2 rounded-lg bg-rust px-5 py-2.5 text-sm font-semibold text-white hover:bg-rust-dark disabled:opacity-60">{salvando && <Spinner />}Salvar alterações</button></div>
      </form>
    </div>
  );
}
