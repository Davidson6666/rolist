import { ChangeEvent, FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError } from '../services/api';
import { uploadImages } from '../services/cloudinary';
import { CATEGORIAS, MARCAS, CONDICOES } from '../types';
import { formatCondicao } from '../utils/format';
import { getCategoryFields, type CategoryField } from '../types/categories';
import { analisarProdutoComIA } from '../services/aiAnalysis';
import Spinner from '../components/Spinner';
import { detectCategoryFromText } from '../utils/categoryDetection';

const MIN_FOTOS = 3;
const MAX_FOTOS = 6;

export default function CreateListing() {
  const navigate = useNavigate();

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [preco, setPreco] = useState('');
  const [condicao, setCondicao] = useState<string>('seminovo');
  const [categoriaId, setCategoriaId] = useState<number>(CATEGORIAS[0].id);
  const [brandId, setBrandId] = useState<number>(MARCAS[0].id);
  const [localizacao, setLocalizacao] = useState('');

  const [arquivos, setArquivos] = useState<File[]>([]);
  const [previews, setPrevias] = useState<string[]>([]);

  const [enviandoFotos, setEnviandoFotos] = useState(false);
  const [progresso, setProgresso] = useState({ done: 0, total: 0 });
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);

  // Campos dinâmicos por categoria
  const categoriaSelecionada = CATEGORIAS.find(c => c.id === categoriaId);
  const camposDinamicos = categoriaSelecionada ? getCategoryFields(categoriaSelecionada.nome) : [];
  const [valoresCampos, setValoresCampos] = useState<Record<string, string | number | boolean>>({});

  const [analisandoIA, setAnalisandoIA] = useState(false);

  function handleTitulo(value: string) {
    setTitulo(value);
    const categoriaDetectada = detectCategoryFromText(value);
    if (!categoriaDetectada) return;

    const categoria = CATEGORIAS.find((item) => item.nome === categoriaDetectada);
    if (categoria) setCategoriaId(categoria.id);
  }

  function handleFotos(e: ChangeEvent<HTMLInputElement>) {
    const novos = Array.from(e.target.files || []).slice(0, MAX_FOTOS - arquivos.length);
    if (novos.length === 0) return;
    setArquivos((prev) => [...prev, ...novos]);
    setPrevias((prev) => [...prev, ...novos.map((f) => URL.createObjectURL(f))]);
    e.target.value = '';
  }

  function removerFoto(index: number) {
    setArquivos((prev) => prev.filter((_, i) => i !== index));
    setPrevias((prev) => prev.filter((_, i) => i !== index));
  }

  function handleCampoDinamico(fieldId: string, value: string | number | boolean) {
    setValoresCampos((prev) => ({ ...prev, [fieldId]: value }));
  }

  async function analisarComIA() {
    if (!titulo.trim()) {
      setErro('Preencha o título primeiro para a IA analisar');
      return;
    }

    setAnalisandoIA(true);
    setErro(null);

    try {
      const resultado = await analisarProdutoComIA(titulo, previews);
      
      if (resultado) {
        // Atualiza categoria se a IA conseguiu identificar
        const categoriaBuscada = CATEGORIAS.find(c => c.nome === resultado.categoria);
        if (categoriaBuscada) {
          setCategoriaId(categoriaBuscada.id);
        }

        // Preenche os campos com as sugestões da IA
        setValoresCampos(resultado.campos);

        if (resultado.confianca < 0.7) {
          setErro(`⚠️ IA teve ${Math.round(resultado.confianca * 100)}% de confiança. Revise as informações sugeridas.`);
        }
      } else {
        setErro('Não consegui analisar o produto. Tente preencher os campos manualmente.');
      }
    } catch (err) {
      setErro('Erro ao analisar com IA. Tente novamente.');
      console.error(err);
    } finally {
      setAnalisandoIA(false);
    }
  }

  function validar(): string | null {
    if (titulo.trim().length < 10) return 'O título precisa ter pelo menos 10 caracteres.';
    if (descricao.trim().length < 20) return 'A descrição precisa ter pelo menos 20 caracteres.';
    if (arquivos.length < MIN_FOTOS) return `Você precisa adicionar no mínimo ${MIN_FOTOS} fotos.`;
    if (arquivos.length > MAX_FOTOS) return `Máximo ${MAX_FOTOS} fotos permitidas.`;
    const precoNum = parseFloat(preco.replace(',', '.'));
    if (!precoNum || precoNum <= 0) return 'Informe um preço válido.';
    if (!localizacao.trim()) return 'Informe a cidade e o estado.';
    
    // Valida campos obrigatórios dinâmicos
    for (const campo of camposDinamicos.filter(c => c.required)) {
      if (!valoresCampos[campo.id]) {
        return `Preencha o campo "${campo.label}"`;
      }
    }

    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);

    const msgValidacao = validar();
    if (msgValidacao) {
      setErro(msgValidacao);
      return;
    }

    setSalvando(true);
    try {
      let fotos: string[] = [];
      if (arquivos.length > 0) {
        setEnviandoFotos(true);
        setProgresso({ done: 0, total: arquivos.length });
        fotos = await uploadImages(arquivos, (done, total) => setProgresso({ done, total }));
        setEnviandoFotos(false);
      }

      await api.post('/listings', {
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        preco: parseFloat(preco.replace(',', '.')),
        condicao,
        categoria_id: categoriaId,
        brand_id: brandId,
        localizacao: localizacao.trim(),
        fotos,
        campos_dinamicos: valoresCampos,
      });

      setSucesso(true);
      setTimeout(() => navigate('/meus-anuncios'), 1600);
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : 'Não foi possível publicar o anúncio agora.');
    } finally {
      setSalvando(false);
      setEnviandoFotos(false);
    }
  }

  if (sucesso) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-moss-light text-moss">
          ✓
        </span>
        <h1 className="font-display text-xl font-bold text-ink">Anúncio enviado!</h1>
        <p className="mt-2 text-sm text-muted">
          Seu anúncio já está publicado. Você será direcionado para seus anúncios em instantes.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex items-start gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-rust-light">
          <span className="text-3xl">📦</span>
        </div>
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">
            Anunciar produto
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Fotos nítidas e uma descrição completa ajudam seu anúncio a vender mais rápido.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Formulário - 2 colunas */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Seção de Fotos */}
            <section className="rounded-xl border border-line bg-surface p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-lg">📸</span>
                  <span className="text-sm font-semibold text-ink">
                    Fotos <span className="font-normal text-muted">({arquivos.length}/{MAX_FOTOS})</span>
                  </span>
                </div>
                {arquivos.length < MIN_FOTOS && (
                  <span className="text-xs px-2 py-1 bg-rust/10 text-rust rounded">
                    Mínimo {MIN_FOTOS} fotos
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                {previews.map((src, i) => (
                  <div
                    key={src}
                    className="group relative h-20 w-20 overflow-hidden rounded-lg border border-line bg-paper shadow-sm transition hover:shadow-md"
                  >
                    <img src={src} alt="" className="h-full w-full object-cover transition group-hover:scale-105" />
                    <button
                      type="button"
                      onClick={() => removerFoto(i)}
                      className="absolute right-0 top-0 flex h-5 w-5 items-center justify-center rounded-full bg-rust text-xs font-bold text-white opacity-0 transition group-hover:opacity-100"
                      aria-label="Remover foto"
                    >
                      ×
                    </button>
                  </div>
                ))}
                {arquivos.length < MAX_FOTOS && (
                  <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-moss/50 bg-moss-light text-moss transition hover:border-moss hover:bg-moss/15">
                    <span className="text-xl leading-none">+</span>
                    <input type="file" accept="image/*" multiple onChange={handleFotos} className="hidden" />
                  </label>
                )}
              </div>
              {enviandoFotos && (
                <div className="mt-4 flex items-center gap-2 text-sm text-moss">
                  <Spinner />
                  <span>Enviando fotos ({progresso.done}/{progresso.total})...</span>
                </div>
              )}
            </section>

            {/* Seção de Informações Básicas */}
            <section className="rounded-xl border border-line bg-surface p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <span className="text-lg">✏️</span>
                <span className="text-sm font-semibold text-ink">Informações do anúncio</span>
              </div>
              <div className="flex flex-col gap-5">
                <label className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-ink">Título *</span>
                  <input
                    required
                    value={titulo}
                    onChange={(e) => handleTitulo(e.target.value)}
                    placeholder="Ex.: RTX 3060 Ti 8 GB seminova, com nota fiscal"
                    className="rounded-lg border border-line bg-paper px-4 py-3 text-sm placeholder:text-muted/70 focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20 transition"
                  />
                  <span className="text-xs text-muted">{titulo.length}/200 caracteres</span>
                  <span className="text-xs text-moss">A categoria é sugerida automaticamente a partir de palavras-chave do título; você pode alterá-la abaixo.</span>
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-ink">Descrição *</span>
                  <textarea
                    required
                    rows={5}
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                    placeholder="Conte o estado de conservação, tempo de uso, se tem caixa e nota, motivo da venda..."
                    className="resize-none rounded-lg border border-line bg-paper px-4 py-3 text-sm placeholder:text-muted/70 focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20 transition"
                  />
                  <span className="text-xs text-muted">{descricao.length}/5000 caracteres</span>
                </label>
              </div>
            </section>

            {/* Seção de Classificação */}
            <section className="rounded-xl border border-line bg-surface p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <span className="text-lg">🏷️</span>
                <span className="text-sm font-semibold text-ink">Classificação</span>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <label className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-ink">Categoria *</span>
                  <select
                    value={categoriaId}
                    onChange={(e) => setCategoriaId(Number(e.target.value))}
                    className="rounded-lg border border-line bg-paper px-3.5 py-2.5 text-sm focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20 transition"
                  >
                    {CATEGORIAS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-ink">Marca *</span>
                  <select
                    value={brandId}
                    onChange={(e) => setBrandId(Number(e.target.value))}
                    className="rounded-lg border border-line bg-paper px-3.5 py-2.5 text-sm focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20 transition"
                  >
                    {MARCAS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nome}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-ink">Preço (R$) *</span>
                  <input
                    required
                    inputMode="decimal"
                    value={preco}
                    onChange={(e) => setPreco(e.target.value)}
                    placeholder="0,00"
                    className="rounded-lg border border-line bg-paper px-3.5 py-2.5 text-sm font-mono placeholder:text-muted/70 focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20 transition"
                  />
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-ink">Condição *</span>
                  <select
                    value={condicao}
                    onChange={(e) => setCondicao(e.target.value)}
                    className="rounded-lg border border-line bg-paper px-3.5 py-2.5 text-sm focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20 transition"
                  >
                    {CONDICOES.map((c) => (
                      <option key={c} value={c}>
                        {formatCondicao(c)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </section>

            {/* Seção de Campos Dinâmicos */}
            {camposDinamicos.length > 0 && (
              <section className="rounded-xl border border-line bg-surface p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">⚙️</span>
                    <span className="text-sm font-semibold text-ink">Especificações de {categoriaSelecionada?.nome}</span>
                  </div>
                  <button
                    type="button"
                    onClick={analisarComIA}
                    disabled={analisandoIA || !titulo.trim()}
                    className="flex items-center gap-1 rounded-lg bg-moss-light px-3 py-1.5 text-xs font-semibold text-moss transition hover:bg-moss/15 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {analisandoIA ? <Spinner /> : '🤖'}
                    {analisandoIA ? 'Analisando...' : 'Preencher com IA'}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {camposDinamicos.map((campo) => (
                    <RenderCampo
                      key={campo.id}
                      campo={campo}
                      valor={valoresCampos[campo.id] ?? ''}
                      onChange={(v) => handleCampoDinamico(campo.id, v)}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Seção de Localização */}
            <section className="rounded-xl border border-line bg-surface p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <span className="text-lg">📍</span>
                <span className="text-sm font-semibold text-ink">Localização</span>
              </div>
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-ink">Cidade - UF *</span>
                <input
                  required
                  value={localizacao}
                  onChange={(e) => setLocalizacao(e.target.value)}
                  placeholder="São Paulo - SP"
                  className="rounded-lg border border-line bg-paper px-4 py-3 text-sm placeholder:text-muted/70 focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20 transition"
                />
              </label>
            </section>

            {/* Mensagens de erro */}
            {erro && (
              <div className="flex items-center gap-3 rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3">
                <span className="text-lg">⚠️</span>
                <p className="text-sm text-rust-dark">{erro}</p>
              </div>
            )}

            {/* Botão de envio */}
            <button
              type="submit"
              disabled={salvando}
              className="flex items-center justify-center gap-2 rounded-lg bg-rust px-4 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-rust-dark hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
            >
              {salvando && <Spinner />}
              {enviandoFotos
                ? `Enviando fotos (${progresso.done}/${progresso.total})...`
                : salvando
                ? 'Publicando...'
                : '🚀 Publicar anúncio'}
            </button>
          </form>
        </div>

        {/* Prévia - 1 coluna */}
        <div className="lg:col-span-1">
          <div className="sticky top-20 rounded-xl border border-line bg-surface p-6 shadow-sm">
            <div className="mb-4">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-moss">Prévia do anúncio</span>
            </div>

            {/* Imagens da prévia */}
            <div className="mb-4">
              <div className="grid grid-cols-3 gap-2 mb-2">
                {previews.slice(0, 3).map((src, i) => (
                  <div
                    key={src}
                    className="aspect-square overflow-hidden rounded-lg border border-line bg-paper shadow-sm"
                  >
                    <img src={src} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              {previews.length === 0 && (
                <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed border-moss/40 bg-moss-light">
                  <span className="text-3xl">📸</span>
                </div>
              )}
              {previews.length > 3 && (
                <div className="text-xs text-muted text-center">+{previews.length - 3} fotos</div>
              )}
            </div>

            <div className="space-y-3 border-t border-line/40 pt-3">
              <div>
                <div className="flex gap-2 flex-wrap">
                  {categoriaSelecionada && (
                    <>
                      <span className="inline-block rounded bg-moss-light px-2 py-1 text-xs font-medium text-moss">
                        {categoriaSelecionada.nome}
                      </span>
                      <span className="inline-block rounded bg-gold-light px-2 py-1 text-xs font-medium text-gold">
                        {formatCondicao(condicao)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-base font-semibold text-ink line-clamp-2">
                  {titulo || 'Título do seu produto'}
                </h3>
              </div>

              <p className="text-xs text-muted line-clamp-3">
                {descricao || 'A descrição do seu produto aparecerá aqui.'}
              </p>

              <div className="border-t border-line/40 pt-3 flex justify-between items-end">
                <div>
                  <span className="text-lg font-bold text-rust">
                    R$ {preco ? Number(preco.replace(',', '.')).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '0,00'}
                  </span>
                </div>
                <div className="text-xs text-muted">
                  {localizacao || 'Sua localização'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Componente para renderizar campos dinâmicos
function RenderCampo({
  campo,
  valor,
  onChange,
}: {
  campo: CategoryField;
  valor: string | number | boolean;
  onChange: (v: string | number | boolean) => void;
}) {
  const classesInput = 'w-full rounded-lg border border-line bg-paper px-3.5 py-2.5 text-sm transition focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20';
  const safeValue = typeof valor === 'boolean' ? '' : String(valor ?? '');

  if (campo.type === 'select') {
    return (
      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">
          {campo.label} {campo.required && '*'}
        </span>
        <select value={safeValue} onChange={(e) => onChange(e.target.value)} className={classesInput}>
          <option value="">Selecione...</option>
          {campo.options?.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (campo.type === 'checkbox') {
    return (
      <label className="flex items-center gap-2 p-2">
        <input
          type="checkbox"
          checked={!!valor}
          onChange={(e) => onChange(e.target.checked)}
          className="h-4 w-4 accent-moss"
        />
        <span className="text-sm font-medium text-ink">{campo.label}</span>
      </label>
    );
  }

  if (campo.type === 'textarea') {
    return (
      <label className="flex flex-col gap-2 col-span-full">
        <span className="text-sm font-medium text-ink">
          {campo.label} {campo.required && '*'}
        </span>
        <textarea
          value={safeValue}
          onChange={(e) => onChange(e.target.value)}
          placeholder={campo.placeholder}
          rows={3}
          className={classesInput + ' resize-none'}
        />
      </label>
    );
  }

  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-medium text-ink">
        {campo.label} {campo.required && '*'}
      </span>
      <input
        type={campo.type}
        value={safeValue}
        onChange={(e) => onChange(campo.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
        placeholder={campo.placeholder}
        className={classesInput}
      />
    </label>
  );
}
