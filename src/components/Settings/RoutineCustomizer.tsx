import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { PRODUCTS } from '../../data/products';
import { getDefaultTemplateSteps } from '../../data/routineSchedule';
import type {
  CustomRoutineTemplates,
  Product,
  ProductCategory,
  RoutineStepDefinition,
  RoutineTemplateKey,
} from '../../types/routine';

interface RoutineCustomizerProps {
  customTemplates?: CustomRoutineTemplates;
  customProducts?: Product[];
  activeProducts: Product[];
  onChangeCustomTemplates: (next: CustomRoutineTemplates) => void;
  onChangeCustomProducts: (next: Product[] | undefined) => void;
}

const TEMPLATE_TABS: { key: RoutineTemplateKey; label: string }[] = [
  { key: 'morningBasic', label: 'AM Basic' },
  { key: 'morningTreatment', label: 'AM Treatment' },
  { key: 'nightBasic', label: 'PM Basic' },
  { key: 'nightTreatment', label: 'PM Treatment' },
];

const CATEGORY_OPTIONS: { value: ProductCategory; label: string }[] = [
  { value: 'cleanser', label: 'Cleanser' },
  { value: 'treatment', label: 'Treatment / Serum' },
  { value: 'moisturizer', label: 'Moisturizer' },
  { value: 'sunscreen', label: 'Sunscreen' },
  { value: 'prep', label: 'Prep / Wait' },
];

export function RoutineCustomizer({
  customTemplates,
  customProducts,
  activeProducts,
  onChangeCustomTemplates,
  onChangeCustomProducts,
}: RoutineCustomizerProps) {
  const [activeTemplate, setActiveTemplate] =
    useState<RoutineTemplateKey>('morningBasic');
  const [editingStepId, setEditingStepId] = useState<string | null>(null);
  const [showProductList, setShowProductList] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const productList: Product[] = customProducts ?? Object.values(PRODUCTS);
  const activeProductIds = new Set(activeProducts.map((p) => p.id));

  const steps: RoutineStepDefinition[] = (
    customTemplates?.[activeTemplate] ?? getDefaultTemplateSteps(activeTemplate)
  ).map((s, idx) => ({ ...s, stepNumber: idx + 1 }));

  const isCustomized = Boolean(customTemplates?.[activeTemplate]);

  const updateTemplateSteps = (nextSteps: RoutineStepDefinition[]) => {
    const normalized = nextSteps.map((s, idx) => ({
      ...s,
      stepNumber: idx + 1,
    }));
    onChangeCustomTemplates({
      ...(customTemplates ?? {}),
      [activeTemplate]: normalized,
    });
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= steps.length) return;
    const next = [...steps];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    updateTemplateSteps(next);
  };

  const handleDeleteStep = (stepId: string) => {
    if (steps.length <= 1) return;
    const next = steps.filter((s) => s.id !== stepId);
    if (editingStepId === stepId) setEditingStepId(null);
    updateTemplateSteps(next);
  };

  const handleUpdateStep = (
    stepId: string,
    patch: Partial<RoutineStepDefinition>
  ) => {
    const next = steps.map((s) => (s.id === stepId ? { ...s, ...patch } : s));
    updateTemplateSteps(next);
  };

  const handleAddStep = () => {
    const defaultProd = productList[0];
    const newId = `custom-${activeTemplate}-${Date.now()}`;
    const newStep: RoutineStepDefinition = {
      id: newId,
      stepNumber: steps.length + 1,
      title: 'New Step',
      productId: defaultProd?.id,
      productName: defaultProd?.name ?? 'Wait 20–30 minutes',
      instruction: 'Apply as directed.',
      category: defaultProd?.category ?? 'treatment',
    };
    updateTemplateSteps([...steps, newStep]);
    setEditingStepId(newId);
  };

  const handleResetTemplate = () => {
    const next = { ...(customTemplates ?? {}) };
    delete next[activeTemplate];
    setEditingStepId(null);
    onChangeCustomTemplates(next);
  };

  const handleUpdateProduct = (productId: string, patch: Partial<Product>) => {
    const next = productList.map((p) =>
      p.id === productId ? { ...p, ...patch } : p
    );
    onChangeCustomProducts(next);

    // Sync product name/category on any customized template steps referencing this productId
    if (customTemplates && (patch.name !== undefined || patch.category !== undefined)) {
      const updatedTemplates: CustomRoutineTemplates = { ...customTemplates };
      let changed = false;
      for (const key of Object.keys(updatedTemplates) as RoutineTemplateKey[]) {
        const list = updatedTemplates[key];
        if (!list) continue;
        if (list.some((s) => s.productId === productId)) {
          changed = true;
          updatedTemplates[key] = list.map((s) =>
            s.productId === productId
              ? {
                  ...s,
                  productName: patch.name ?? s.productName,
                  category: patch.category ?? s.category,
                }
              : s
          );
        }
      }
      if (changed) onChangeCustomTemplates(updatedTemplates);
    }
  };

  const handleAddProduct = () => {
    const newId = `custom-prod-${Date.now()}`;
    const newProduct: Product = {
      id: newId,
      name: 'New Product',
      category: 'treatment',
      activeInRoutine: false,
      notes: '',
    };
    onChangeCustomProducts([...productList, newProduct]);
    setEditingProductId(newId);
  };

  const handleDeleteProduct = (productId: string) => {
    const next = productList.filter((p) => p.id !== productId);
    if (editingProductId === productId) setEditingProductId(null);
    onChangeCustomProducts(next);
  };

  return (
    <section
      id="customize-routine"
      className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-4 shadow-[0_1px_3px_rgba(17,24,39,0.06)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-[#111827]">
            Products &amp; Routine Steps
          </h2>
          <p className="mt-0.5 text-sm text-[#4B5563]">
            Customize AM/PM steps and pick products from your product list.
          </p>
        </div>
        {isCustomized && (
          <button
            type="button"
            onClick={handleResetTemplate}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-2.5 py-1 text-xs font-semibold text-[#111827] hover:bg-[#EBF1F6]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Defaults
          </button>
        )}
      </div>

      {/* Template selector */}
      <div
        role="tablist"
        aria-label="Routine templates"
        className="grid grid-cols-2 gap-1 rounded-2xl border border-[#D1D5DB] bg-[#F1F3F5] p-1 sm:grid-cols-4"
      >
        {TEMPLATE_TABS.map(({ key, label }) => {
          const active = activeTemplate === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveTemplate(key);
                setEditingStepId(null);
              }}
              className={`min-h-[36px] rounded-xl px-2 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#263D5A] text-white'
                  : 'text-[#4B5563] hover:bg-white hover:text-[#111827]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Steps list */}
      <div className="space-y-2.5">
        {steps.map((step, index) => {
          const isEditing = editingStepId === step.id;
          return (
            <div
              key={step.id}
              className="rounded-xl border border-[#D1D5DB] bg-[#F7F8FA] p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
                    Step {String(step.stepNumber).padStart(2, '0')} ·{' '}
                    {step.category}
                  </p>
                  <p className="truncate text-sm font-semibold text-[#111827]">
                    {step.title} —{' '}
                    <span className="text-[#263D5A]">{step.productName}</span>
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => handleMove(index, -1)}
                    aria-label="Move step up"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D1D5DB] bg-white text-[#4B5563] hover:bg-[#EBF1F6] disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === steps.length - 1}
                    onClick={() => handleMove(index, 1)}
                    aria-label="Move step down"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D1D5DB] bg-white text-[#4B5563] hover:bg-[#EBF1F6] disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingStepId(isEditing ? null : step.id)
                    }
                    aria-label={isEditing ? 'Close editor' : 'Edit step'}
                    className="flex h-8 items-center gap-1 rounded-lg border border-[#D1D5DB] bg-white px-2 text-xs font-semibold text-[#263D5A] hover:bg-[#EBF1F6]"
                  >
                    {isEditing ? (
                      <>
                        Done <ChevronUp className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        Edit <ChevronDown className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={steps.length <= 1}
                    onClick={() => handleDeleteStep(step.id)}
                    aria-label="Remove step"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDB5B0] bg-white text-[#93372E] hover:bg-[#F7EAE8] disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {isEditing && (
                <div className="space-y-3 border-t border-[#D1D5DB] pt-3">
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[#4B5563]">
                        Step title
                      </span>
                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) =>
                          handleUpdateStep(step.id, { title: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#D1D5DB] bg-white px-3 py-1.5 text-sm text-[#111827]"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[#4B5563]">
                        Category
                      </span>
                      <select
                        value={step.category}
                        onChange={(e) =>
                          handleUpdateStep(step.id, {
                            category: e.target.value as ProductCategory,
                          })
                        }
                        className="w-full rounded-xl border border-[#D1D5DB] bg-white px-3 py-1.5 text-sm text-[#111827]"
                      >
                        {CATEGORY_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-[#4B5563]">
                      Product (from Product List below)
                    </span>
                    <select
                      value={step.productId ?? '__prep__'}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '__prep__') {
                          handleUpdateStep(step.id, {
                            productId: undefined,
                            productName: 'Wait 20–30 minutes',
                            category: 'prep',
                          });
                          return;
                        }
                        const prod = productList.find((p) => p.id === val);
                        if (prod) {
                          handleUpdateStep(step.id, {
                            productId: prod.id,
                            productName: prod.name,
                            category: prod.category,
                          });
                        }
                      }}
                      className="w-full rounded-xl border border-[#D1D5DB] bg-white px-3 py-1.5 text-sm text-[#111827]"
                    >
                      <option value="__prep__">
                        None / Prep step (e.g. Wait 20–30 min)
                      </option>
                      {productList.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.category})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-[#4B5563]">
                      Instruction
                    </span>
                    <textarea
                      rows={2}
                      value={step.instruction}
                      onChange={(e) =>
                        handleUpdateStep(step.id, {
                          instruction: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#D1D5DB] bg-white px-3 py-1.5 text-sm text-[#111827]"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-[#4B5563]">
                      Safety note (optional)
                    </span>
                    <input
                      type="text"
                      value={step.safetyNote ?? ''}
                      placeholder="Leave blank if none"
                      onChange={(e) =>
                        handleUpdateStep(step.id, {
                          safetyNote: e.target.value || undefined,
                        })
                      }
                      className="w-full rounded-xl border border-[#D1D5DB] bg-white px-3 py-1.5 text-sm text-[#111827]"
                    />
                  </label>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleAddStep}
        className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#587A9B] bg-[#F7F8FA] px-4 py-2 text-sm font-semibold text-[#263D5A] hover:bg-[#EBF2F8]"
      >
        <Plus className="h-4 w-4" />
        Add step
      </button>

      {/* Dropdown Product List (edit/add/remove products) */}
      <div className="border-t border-[#D1D5DB] pt-3">
        <button
          type="button"
          onClick={() => setShowProductList((v) => !v)}
          aria-expanded={showProductList}
          className="flex w-full items-center justify-between text-left text-sm font-semibold text-[#263D5A]"
        >
          <span>
            Product List ({activeProducts.length} active · {productList.length}{' '}
            total)
          </span>
          {showProductList ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>

        {showProductList && (
          <div className="mt-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-[#4B5563]">
                Edit or add products here — they appear in the step dropdowns
                above.
              </p>
              {customProducts && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingProductId(null);
                    onChangeCustomProducts(undefined);
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#D1D5DB] bg-[#F1F3F5] px-2 py-1 text-[11px] font-semibold text-[#111827] hover:bg-[#EBF1F6]"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              )}
            </div>

            {productList.map((product) => {
              const isEditingProd = editingProductId === product.id;
              const isInRoutine = activeProductIds.has(product.id);
              return (
                <div
                  key={product.id}
                  className="rounded-xl border border-[#D1D5DB] bg-[#F7F8FA] p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-[#111827]">
                          {product.name}
                          {product.subtitle ? ` – ${product.subtitle}` : ''}
                        </span>
                        {isInRoutine && (
                          <span className="rounded-md border border-[#B5CBBF] bg-[#EAF1ED] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#2E5A44]">
                            In routine
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#4B5563]">
                        {product.category}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProductId(isEditingProd ? null : product.id)
                        }
                        className="flex h-8 items-center gap-1 rounded-lg border border-[#D1D5DB] bg-white px-2 text-xs font-semibold text-[#263D5A] hover:bg-[#EBF1F6]"
                      >
                        {isEditingProd ? 'Done' : 'Edit'}
                      </button>
                      <button
                        type="button"
                        disabled={productList.length <= 1}
                        onClick={() => handleDeleteProduct(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDB5B0] bg-white text-[#93372E] hover:bg-[#F7EAE8] disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {isEditingProd && (
                    <div className="space-y-2.5 border-t border-[#D1D5DB] pt-2.5">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#4B5563]">
                            Product name
                          </span>
                          <input
                            type="text"
                            value={product.name}
                            onChange={(e) =>
                              handleUpdateProduct(product.id, {
                                name: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-[#D1D5DB] bg-white px-3 py-1.5 text-sm text-[#111827]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#4B5563]">
                            Category
                          </span>
                          <select
                            value={product.category}
                            onChange={(e) =>
                              handleUpdateProduct(product.id, {
                                category: e.target.value as ProductCategory,
                              })
                            }
                            className="w-full rounded-xl border border-[#D1D5DB] bg-white px-3 py-1.5 text-sm text-[#111827]"
                          >
                            {CATEGORY_OPTIONS.filter(
                              (c) => c.value !== 'prep'
                            ).map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>

                      <label className="block space-y-1">
                        <span className="text-xs font-medium text-[#4B5563]">
                          Notes (optional)
                        </span>
                        <input
                          type="text"
                          value={product.notes ?? ''}
                          placeholder="e.g. Used every morning and night"
                          onChange={(e) =>
                            handleUpdateProduct(product.id, {
                              notes: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-[#D1D5DB] bg-white px-3 py-1.5 text-sm text-[#111827]"
                        />
                      </label>

                      <div className="space-y-2 border-t border-[#D1D5DB] pt-2.5">
                        <p className="text-xs font-semibold text-[#263D5A]">
                          Application guide (optional)
                        </p>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#4B5563]">
                            Amount summary
                          </span>
                          <input
                            type="text"
                            value={product.guide?.amountSummary ?? ''}
                            placeholder="e.g. 2-3 drops, Thin film"
                            onChange={(e) =>
                              handleUpdateProduct(product.id, {
                                guide: {
                                  ...(product.guide ?? {}),
                                  amountSummary: e.target.value || undefined,
                                },
                              })
                            }
                            className="w-full rounded-xl border border-[#D1D5DB] bg-white px-3 py-1.5 text-sm text-[#111827]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#4B5563]">
                            How much (one point per line)
                          </span>
                          <textarea
                            rows={2}
                            value={(product.guide?.howMuch ?? []).join('\n')}
                            placeholder="e.g. Apply 2-3 drops to dry skin."
                            onChange={(e) => {
                              const items = e.target.value
                                .split('\n')
                                .map((s) => s.trim())
                                .filter(Boolean);
                              handleUpdateProduct(product.id, {
                                guide: {
                                  ...(product.guide ?? {}),
                                  howMuch: items.length > 0 ? items : undefined,
                                },
                              });
                            }}
                            className="w-full rounded-xl border border-[#D1D5DB] bg-white px-3 py-1.5 text-sm text-[#111827]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#4B5563]">
                            Where to apply (one point per line)
                          </span>
                          <textarea
                            rows={2}
                            value={(product.guide?.whereToApply ?? []).join('\n')}
                            placeholder="e.g. Cheeks and forehead"
                            onChange={(e) => {
                              const items = e.target.value
                                .split('\n')
                                .map((s) => s.trim())
                                .filter(Boolean);
                              handleUpdateProduct(product.id, {
                                guide: {
                                  ...(product.guide ?? {}),
                                  whereToApply:
                                    items.length > 0 ? items : undefined,
                                },
                              });
                            }}
                            className="w-full rounded-xl border border-[#D1D5DB] bg-white px-3 py-1.5 text-sm text-[#111827]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#4B5563]">
                            Avoid these areas (one point per line)
                          </span>
                          <textarea
                            rows={2}
                            value={(product.guide?.avoidAreas ?? []).join('\n')}
                            placeholder="e.g. Eyelids and lips"
                            onChange={(e) => {
                              const items = e.target.value
                                .split('\n')
                                .map((s) => s.trim())
                                .filter(Boolean);
                              handleUpdateProduct(product.id, {
                                guide: {
                                  ...(product.guide ?? {}),
                                  avoidAreas:
                                    items.length > 0 ? items : undefined,
                                },
                              });
                            }}
                            className="w-full rounded-xl border border-[#D1D5DB] bg-white px-3 py-1.5 text-sm text-[#111827]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-[#4B5563]">
                            Tip (optional)
                          </span>
                          <input
                            type="text"
                            value={product.guide?.extraTip ?? ''}
                            placeholder="e.g. Wait 2 minutes before moisturizer"
                            onChange={(e) =>
                              handleUpdateProduct(product.id, {
                                guide: {
                                  ...(product.guide ?? {}),
                                  extraTip: e.target.value || undefined,
                                },
                              })
                            }
                            className="w-full rounded-xl border border-[#D1D5DB] bg-white px-3 py-1.5 text-sm text-[#111827]"
                          />
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              onClick={handleAddProduct}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#587A9B] bg-white px-4 py-2 text-xs font-semibold text-[#263D5A] hover:bg-[#EBF2F8]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add product to list
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
