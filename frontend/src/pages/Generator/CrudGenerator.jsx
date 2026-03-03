import { useState, useCallback } from "react";
import Case from "@/components/Case";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { toast } from "@/utils/toast";

// ─── Field Type Options ──────────────────────────────────────────────────────
const FIELD_TYPES = [
    { value: "text", label: "Type Text" },
    { value: "number", label: "Type Number" },
    { value: "date", label: "Type Date" },
    { value: "textarea", label: "Textarea" },
    { value: "select", label: "Select Option" },
    { value: "email", label: "Type Email" },
    { value: "password", label: "Type Password" },
    { value: "boolean", label: "Boolean" },
    { value: "file", label: "Type File" },
];

const EMPTY_COLUMN = { title: "", field: "", type: "text", validator: "" };

export default function CrudGenerator() {
    useDocumentTitle("CRUD Generator");

    // ─── State ───────────────────────────────────────────────────────────
    const [controllerName, setControllerName] = useState(""); // e.g. "Product" or "DataProduct"
    const [modelName, setModelName] = useState(""); // e.g. "DataProduct"
    const [timestamps, setTimestamps] = useState("yes");
    const [columns, setColumns] = useState([{ ...EMPTY_COLUMN }]);
    const [generatedCode, setGeneratedCode] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);

    // ─── Column Handlers ─────────────────────────────────────────────────
    const addRow = () => setColumns((prev) => [...prev, { ...EMPTY_COLUMN }]);

    const removeRow = (index) => {
        if (columns.length <= 1) return;
        setColumns((prev) => prev.filter((_, i) => i !== index));
    };

    const updateColumn = (index, key, value) => {
        setColumns((prev) => prev.map((col, i) => (i === index ? { ...col, [key]: value } : col)));
    };

    // ─── Code Generation ─────────────────────────────────────────────────
    const handleGenerate = useCallback(() => {
        // Validation
        if (!controllerName.trim()) {
            toast.error("Name Controller is required");
            return;
        }
        if (!modelName.trim()) {
            toast.error("Name Model is required");
            return;
        }
        const validColumns = columns.filter((c) => c.title.trim() && c.field.trim());
        if (validColumns.length === 0) {
            toast.error("At least one column with Title and Field is required");
            return;
        }

        setIsGenerating(true);

        try {
            const config = {
                controllerName: controllerName.trim(),
                modelName: modelName.trim(),
                timestamps: timestamps === "yes",
                columns: validColumns,
            };

            const code = generateAllCode(config);
            setGeneratedCode(code);
            toast.success("Code generated successfully!");
        } catch (err) {
            toast.error("Failed to generate code: " + err.message);
        } finally {
            setIsGenerating(false);
        }
    }, [controllerName, modelName, timestamps, columns]);

    const copyToClipboard = (text, label) => {
        navigator.clipboard.writeText(text).then(() => {
            toast.success(`${label} copied to clipboard!`);
        });
    };

    // ─── Render ──────────────────────────────────────────────────────────
    return (
        <Case>
            <div className="section-header px-4 tw-rounded-none tw-shadow-md tw-shadow-gray-200 lg:tw-rounded-lg">
                <h1 className="mb-1 tw-text-lg">CRUD Generator</h1>
            </div>

            <div className="section-body">
                {/* ── Config Card ── */}
                <div className="card">
                    <div className="card-body px-4">
                        <div className="row">
                            <div className="col-md-4">
                                <div className="form-group">
                                    <label>
                                        <strong>Name Controller</strong>
                                        <br />
                                        <small className="text-muted">Ex: Product || DataProduct</small>
                                    </label>
                                    <input type="text" className="form-control" placeholder="Product" value={controllerName} onChange={(e) => setControllerName(e.target.value)} />
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="form-group">
                                    <label>
                                        <strong>Name Model</strong>
                                        <br />
                                        <small className="text-muted">Ex: DataProduct</small>
                                    </label>
                                    <input type="text" className="form-control" placeholder="DataProduct" value={modelName} onChange={(e) => setModelName(e.target.value)} />
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="form-group">
                                    <label>
                                        <strong>Timestamps</strong>
                                        <br />
                                        <small className="text-muted">Ex: Ya</small>
                                    </label>
                                    <select className="form-control" value={timestamps} onChange={(e) => setTimestamps(e.target.value)}>
                                        <option value="yes">Yes</option>
                                        <option value="no">No</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* ── Columns Table ── */}
                        <div className="table-responsive">
                            <table className="table table-bordered">
                                <thead className="tw-bg-gray-50">
                                    <tr>
                                        <th>
                                            <strong>Title</strong>
                                            <br />
                                            <small className="text-muted">Ex: Name Product</small>
                                        </th>
                                        <th>
                                            <strong>Field</strong>
                                            <br />
                                            <small className="text-muted">Ex: name_product</small>
                                        </th>
                                        <th>
                                            <strong>Type</strong>
                                            <br />
                                            <small className="text-muted">Ex: Input Text</small>
                                        </th>
                                        <th>
                                            <strong>Validator</strong>
                                            <br />
                                            <small className="text-muted">Ex: required|max:20|string</small>
                                        </th>
                                        <th width="5%" className="text-center">
                                            <i className="fas fa-cog"></i>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {columns.map((col, idx) => (
                                        <tr key={idx}>
                                            <td>
                                                <input type="text" className="form-control" placeholder="Nama Produk" value={col.title} onChange={(e) => updateColumn(idx, "title", e.target.value)} />
                                            </td>
                                            <td>
                                                <input type="text" className="form-control" placeholder="nama_produk" value={col.field} onChange={(e) => updateColumn(idx, "field", e.target.value)} />
                                            </td>
                                            <td>
                                                <select className="form-control" value={col.type} onChange={(e) => updateColumn(idx, "type", e.target.value)}>
                                                    {FIELD_TYPES.map((ft) => (
                                                        <option key={ft.value} value={ft.value}>
                                                            {ft.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td>
                                                <input type="text" className="form-control" placeholder="required" value={col.validator} onChange={(e) => updateColumn(idx, "validator", e.target.value)} />
                                            </td>
                                            <td className="text-center tw-align-middle">
                                                <button type="button" className="btn btn-danger btn-sm" onClick={() => removeRow(idx)} disabled={columns.length <= 1}>
                                                    <i className="fas fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="text-right">
                            <button type="button" className="btn btn-outline-primary" onClick={addRow}>
                                Add Row
                            </button>
                        </div>
                    </div>
                </div>

                {/* ── Generated Code ── */}
                {generatedCode && (
                    <div className="card">
                        <div className="card-body">
                            <h4 className="mb-3">Generated Code</h4>
                            <ul className="nav nav-tabs" id="codeTab" role="tablist">
                                {generatedCode.map((file, idx) => (
                                    <li className="nav-item" key={idx}>
                                        <a className={`nav-link ${idx === 0 ? "active" : ""}${file.isCli ? " tw-font-bold" : ""}`} data-toggle="tab" href={`#tab-${idx}`} role="tab" style={file.isCli ? { background: idx === 0 ? "#1e1e1e" : "transparent", color: idx === 0 ? "#4ade80" : "#6c757d", borderColor: idx === 0 ? "#1e1e1e" : "" } : {}}>
                                            {file.isCli && <i className="fas fa-terminal mr-1"></i>}
                                            {file.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                            <div className="tab-content mt-3">
                                {generatedCode.map((file, idx) => (
                                    <div className={`tab-pane fade ${idx === 0 ? "show active" : ""}`} id={`tab-${idx}`} role="tabpanel" key={idx}>
                                        <div className="tw-mb-2 tw-flex tw-items-center tw-justify-between">
                                            <code className={`tw-text-sm ${file.isCli ? "tw-text-green-500" : "tw-text-gray-500"}`}>
                                                {file.isCli && <i className="fas fa-terminal mr-1"></i>}
                                                {file.path}
                                            </code>
                                            <button className={`btn btn-sm ${file.isCli ? "btn-outline-success" : "btn-outline-primary"}`} onClick={() => copyToClipboard(file.code, file.label)}>
                                                <i className="fas fa-copy mr-1"></i> Copy
                                            </button>
                                        </div>
                                        {file.isCli && (
                                            <div className="alert alert-info tw-mb-3 tw-flex tw-items-start tw-gap-2">
                                                <i className="fas fa-info-circle tw-mt-1"></i>
                                                <small>
                                                    Jalankan command ini di terminal dari <strong>root project directory</strong>. Setelah file dibuat, paste kode dari masing-masing tab ke file yang sesuai.
                                                </small>
                                            </div>
                                        )}
                                        <pre className={`tw-max-h-[500px] tw-overflow-auto tw-rounded tw-p-4 tw-text-sm ${file.isCli ? "tw-bg-[#0d1117] tw-font-mono tw-text-[#58a6ff]" : "tw-bg-gray-900 tw-text-green-400"}`}>
                                            <code>{file.code}</code>
                                        </pre>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* ── FAB Generate Button ── */}
            <button onClick={handleGenerate} disabled={isGenerating} className="btn btn-primary tw-fixed tw-bottom-8 tw-right-8 tw-z-50 tw-flex tw-h-14 tw-w-14 tw-items-center tw-justify-center tw-rounded-full tw-shadow-lg tw-transition hover:tw-scale-110" title="Generate CRUD Code">
                {isGenerating ? <i className="fas fa-spinner fa-spin tw-text-xl"></i> : <i className="fas fa-plus tw-text-xl"></i>}
            </button>
        </Case>
    );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CODE GENERATION ENGINE
// ═══════════════════════════════════════════════════════════════════════════════

function generateAllCode(config) {
    const { controllerName, modelName, columns, timestamps } = config;

    // Naming conventions
    const pascal = toPascalCase(controllerName); // "Product", "DataProduct"
    const camel = toCamelCase(controllerName); // "product", "dataProduct"
    const kebab = toKebabCase(controllerName); // "product", "data-product"
    const snake = toSnakeCase(controllerName); // "product", "data_product"
    const plural = pluralize(kebab); // "products", "data-products"
    const pluralSnake = pluralize(snake); // "products", "data_products"
    const modelPascal = toPascalCase(modelName); // "DataProduct"
    const UPPER_KEY = pluralSnake.toUpperCase(); // "PRODUCTS", "DATA_PRODUCTS"

    const ctx = { pascal, camel, kebab, snake, plural, pluralSnake, modelPascal, UPPER_KEY, columns, timestamps };

    return [
        { label: "⚡ CLI", path: `Terminal commands — create files & migrate`, code: genCliCommands(ctx), isCli: true },
        { label: "Prisma Schema", path: `prisma/schema.prisma (append)`, code: genPrismaModel(ctx) },
        { label: "Validator", path: `backend/src/validators/${kebab}.ts`, code: genValidator(ctx) },
        { label: "Repository", path: `backend/src/repositories/${kebab}.repository.ts`, code: genRepository(ctx) },
        { label: "Service", path: `backend/src/services/${kebab}.service.ts`, code: genService(ctx) },
        { label: "Controller", path: `backend/src/controllers/${kebab}.controller.ts`, code: genController(ctx) },
        { label: "Route", path: `backend/src/routes/${plural}.ts`, code: genRoute(ctx) },
        { label: "Register Route", path: `backend/src/index.ts (add)`, code: genRegisterRoute(ctx) },
        { label: "API Service", path: `frontend/src/services/api.js (append)`, code: genFrontendApi(ctx) },
        { label: "Hook", path: `frontend/src/hooks/use${pascal}.js`, code: genFrontendHook(ctx) },
        { label: "Page", path: `frontend/src/pages/${pascal}/${pascal}.jsx`, code: genFrontendPage(ctx) },
        { label: "Router (add)", path: `frontend/src/components/Router.jsx (add)`, code: genRouterSnippet(ctx) },
        { label: "Nav (add)", path: `frontend/src/components/Navigation.jsx (add)`, code: genNavSnippet(ctx) },
    ];
}

// ─── CLI Commands ────────────────────────────────────────────────────────────
function genCliCommands({ pascal, camel, kebab, plural, pluralSnake }) {
    const toCamelLocal = (s) => s.replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : "")).replace(/^./, (c) => c.toLowerCase());
    const pluralCamel = toCamelLocal(plural);
    return `#!/bin/bash
# ═══════════════════════════════════════════════════════════════════════════════
# CRUD Generator CLI — ${pascal}
# Run these commands from the project root directory
# ═══════════════════════════════════════════════════════════════════════════════

# ─── Step 1: Create Backend Files ─────────────────────────────────────────────
# Create all necessary backend files for ${pascal}

touch backend/src/validators/${kebab}.ts
touch backend/src/repositories/${kebab}.repository.ts
touch backend/src/services/${kebab}.service.ts
touch backend/src/controllers/${kebab}.controller.ts
touch backend/src/routes/${plural}.ts

echo "✅ Backend files created"

# ─── Step 2: Create Frontend Files ────────────────────────────────────────────
# Create the frontend page directory and files

mkdir -p frontend/src/pages/${pascal}
touch frontend/src/hooks/use${pascal}.js
touch frontend/src/pages/${pascal}/${pascal}.jsx

echo "✅ Frontend files created"

# ─── Step 3: Run Prisma Migration ─────────────────────────────────────────────
# After pasting the Prisma schema model, run migration

cd backend
npx prisma migrate dev --name add_${pluralSnake}_table
npx prisma generate
cd ..

echo "✅ Prisma migration completed"

# ─── Step 4: Paste Generated Code ─────────────────────────────────────────────
# Copy the generated code from each tab into the corresponding file:
#
# 1. Append Prisma model     → prisma/schema.prisma
# 2. Paste Validator          → backend/src/validators/${kebab}.ts
# 3. Paste Repository         → backend/src/repositories/${kebab}.repository.ts
# 4. Paste Service            → backend/src/services/${kebab}.service.ts
# 5. Paste Controller         → backend/src/controllers/${kebab}.controller.ts
# 6. Paste Route              → backend/src/routes/${plural}.ts
# 7. Register route in        → backend/src/index.ts
#    import ${pluralCamel}Routes from "./routes/${plural}";
#    app.route("/api/${plural}", ${pluralCamel}Routes);
# 8. Append API service       → frontend/src/services/api.js
# 9. Paste Hook               → frontend/src/hooks/use${pascal}.js
# 10. Paste Page              → frontend/src/pages/${pascal}/${pascal}.jsx
# 11. Add Route in            → frontend/src/components/Router.jsx
# 12. Add NavItem in          → frontend/src/components/Navigation.jsx

echo "✅ All done! Restart backend & frontend servers."

# ─── Quick One-Liner (create all files at once) ──────────────────────────────
# touch backend/src/validators/${kebab}.ts backend/src/repositories/${kebab}.repository.ts backend/src/services/${kebab}.service.ts backend/src/controllers/${kebab}.controller.ts backend/src/routes/${plural}.ts && mkdir -p frontend/src/pages/${pascal} && touch frontend/src/hooks/use${pascal}.js frontend/src/pages/${pascal}/${pascal}.jsx
`;
}

// ─── Prisma Model ────────────────────────────────────────────────────────────
function genPrismaModel({ modelPascal, pluralSnake, columns, timestamps }) {
    const fields = columns.map((col) => {
        const prismaType = mapPrismaType(col.type);
        const isRequired = col.validator.includes("required");
        const opt = isRequired ? "" : "?";
        const dbAnno = col.type === "textarea" ? "  @db.Text" : "";
        const fieldName = toCamelCase(col.field);
        const mapName = col.field !== fieldName ? `  @map("${col.field}")` : "";
        return `  ${fieldName.padEnd(16)} ${prismaType}${opt}${dbAnno}${mapName}`;
    });

    let model = `model ${modelPascal} {\n`;
    model += `  id               String   @id @default(uuid())\n`;
    model += fields.join("\n") + "\n";
    model += `  userId           String   @map("user_id")\n`;
    model += `  user             User     @relation(fields: [userId], references: [id], onDelete: Cascade)\n`;
    if (timestamps) {
        model += `  createdAt        DateTime @default(now()) @map("created_at")\n`;
        model += `  updatedAt        DateTime @updatedAt @map("updated_at")\n`;
    }
    model += `\n  @@map("${pluralSnake}")\n`;
    model += `}`;

    return `// Add this to prisma/schema.prisma\n// Also add \`${toCamelCase(pluralSnake)} ${modelPascal}[]\` to the User model\n\n${model}`;
}

// ─── Zod Validator ───────────────────────────────────────────────────────────
function genValidator({ pascal, columns }) {
    const createFields = [];
    const updateFields = [];

    columns.forEach((col) => {
        const fieldName = toCamelCase(col.field);
        const zodType = mapZodType(col);
        const isRequired = col.validator.includes("required");

        createFields.push(`  ${fieldName}: ${zodType}${isRequired ? "" : ".optional()"},`);
        updateFields.push(`  ${fieldName}: ${zodType}.optional(),`);
    });

    return `import { z } from 'zod'

export const create${pascal}Schema = z.object({
${createFields.join("\n")}
})

export const update${pascal}Schema = z.object({
${updateFields.join("\n")}
})

export type Create${pascal}Input = z.infer<typeof create${pascal}Schema>
export type Update${pascal}Input = z.infer<typeof update${pascal}Schema>
`;
}

// ─── Repository ──────────────────────────────────────────────────────────────
function genRepository({ pascal, camel, modelPascal, pluralSnake, columns }) {
    const createInterface = columns
        .map((col) => {
            const fieldName = toCamelCase(col.field);
            const tsType = mapTsType(col.type);
            const isRequired = col.validator.includes("required");
            return `  ${fieldName}${isRequired ? "" : "?"}: ${tsType};`;
        })
        .join("\n");

    const updateInterface = columns
        .map((col) => {
            const fieldName = toCamelCase(col.field);
            const tsType = mapTsType(col.type);
            return `  ${fieldName}?: ${tsType};`;
        })
        .join("\n");

    const createData = columns
        .map((col) => {
            const fieldName = toCamelCase(col.field);
            const isRequired = col.validator.includes("required");
            return `        ${fieldName}: data.${fieldName}${isRequired ? "" : ` ?? ${mapDefaultValue(col.type)}`},`;
        })
        .join("\n");

    return `import { prisma } from "../lib/prisma";

export interface Create${pascal}Data {
${createInterface}
  userId: string;
}

export interface Update${pascal}Data {
${updateInterface}
}

const ${camel}Include = {
  user: {
    select: { id: true, name: true, email: true },
  },
};

export const ${pascal}Repository = {
  async findById(id: string) {
    return prisma.${toCamelCase(modelPascal)}.findUnique({
      where: { id },
      include: ${camel}Include,
    });
  },

  async findMany(where: { userId?: string }, skip: number, take: number, search?: string) {
    const searchFields = [${columns
        .filter((c) => c.type === "text" || c.type === "textarea" || c.type === "email")
        .map((c) => `{ ${toCamelCase(c.field)}: { contains: search } }`)
        .join(", ")}];

    const fullWhere = {
      ...where,
      ...(search && searchFields.length > 0 && { OR: searchFields }),
    };

    return Promise.all([
      prisma.${toCamelCase(modelPascal)}.findMany({
        where: fullWhere,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: ${camel}Include,
      }),
      prisma.${toCamelCase(modelPascal)}.count({ where: fullWhere }),
    ]);
  },

  async create(data: Create${pascal}Data) {
    return prisma.${toCamelCase(modelPascal)}.create({
      data: {
${createData}
        userId: data.userId,
      },
      include: ${camel}Include,
    });
  },

  async update(id: string, data: Update${pascal}Data) {
    return prisma.${toCamelCase(modelPascal)}.update({
      where: { id },
      data,
      include: ${camel}Include,
    });
  },

  async delete(id: string) {
    return prisma.${toCamelCase(modelPascal)}.delete({ where: { id } });
  },
};
`;
}

// ─── Service ─────────────────────────────────────────────────────────────────
function genService({ pascal, camel }) {
    return `import { ${pascal}Repository } from "../repositories/${toKebabCase(camel)}.repository";
import { NotFoundException } from "../exceptions";

export const ${pascal}Service = {
  async getAll(userId: string, page: number, limit: number, search?: string) {
    const skip = (page - 1) * limit;
    const where = { userId };
    const [data, total] = await ${pascal}Repository.findMany(where, skip, limit, search);

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        ...(search && { search }),
      },
    };
  },

  async getById(id: string, userId: string) {
    const item = await ${pascal}Repository.findById(id);
    if (!item) throw new NotFoundException("${pascal}");
    return item;
  },

  async create(data: any, userId: string) {
    return ${pascal}Repository.create({ ...data, userId });
  },

  async update(id: string, userId: string, data: any) {
    const item = await ${pascal}Repository.findById(id);
    if (!item) throw new NotFoundException("${pascal}");
    return ${pascal}Repository.update(id, data);
  },

  async delete(id: string, userId: string) {
    const item = await ${pascal}Repository.findById(id);
    if (!item) throw new NotFoundException("${pascal}");
    await ${pascal}Repository.delete(id);
  },
};
`;
}

// ─── Controller ──────────────────────────────────────────────────────────────
function genController({ pascal, camel }) {
    const kebab = toKebabCase(camel);
    return `import type { Context } from "hono";
import { ${pascal}Service } from "../services/${kebab}.service";
import { response } from "../utils/response";
import { create${pascal}Schema, update${pascal}Schema } from "../validators/${kebab}";
import { ValidationException } from "../exceptions";

export const ${pascal}Controller = {
  async index(c: Context) {
    const user = c.get("user");
    const page = Number(c.req.query("page")) || 1;
    const limit = Number(c.req.query("limit")) || 10;
    const search = c.req.query("search") || undefined;

    const result = await ${pascal}Service.getAll(user.userId, page, limit, search);
    return response.paginated(c, result.data, result.meta);
  },

  async show(c: Context) {
    const id = c.req.param("id");
    const user = c.get("user");
    const item = await ${pascal}Service.getById(id, user.userId);
    return response.success(c, item);
  },

  async store(c: Context) {
    const user = c.get("user");
    const body = await c.req.json();
    const result = create${pascal}Schema.safeParse(body);
    if (!result.success) throw new ValidationException(result.error.issues);

    const item = await ${pascal}Service.create(result.data, user.userId);
    return response.created(c, item, "${pascal} created successfully");
  },

  async update(c: Context) {
    const id = c.req.param("id");
    const user = c.get("user");
    const body = await c.req.json();
    const result = update${pascal}Schema.safeParse(body);
    if (!result.success) throw new ValidationException(result.error.issues);

    const item = await ${pascal}Service.update(id, user.userId, result.data);
    return response.success(c, item, "${pascal} updated successfully");
  },

  async destroy(c: Context) {
    const id = c.req.param("id");
    const user = c.get("user");
    await ${pascal}Service.delete(id, user.userId);
    return response.noContent(c, "${pascal} deleted successfully");
  },
};
`;
}

// ─── Route ───────────────────────────────────────────────────────────────────
function genRoute({ pascal, plural }) {
    const kebab = toKebabCase(pascal);
    return `import { Hono } from "hono";
import { ${pascal}Controller } from "../controllers/${kebab}.controller";
import { authMiddleware } from "../middleware/auth";

const router = new Hono();

router.use("*", authMiddleware);

router.get("/", ${pascal}Controller.index);
router.post("/", ${pascal}Controller.store);
router.get("/:id", ${pascal}Controller.show);
router.put("/:id", ${pascal}Controller.update);
router.delete("/:id", ${pascal}Controller.destroy);

export default router;
`;
}

// ─── Register Route snippet ──────────────────────────────────────────────────
function genRegisterRoute({ pascal, plural }) {
    return `// Add these lines to backend/src/index.ts:

// 1. Import at the top:
import ${toCamelCase(plural)}Routes from "./routes/${plural}";

// 2. Register route (after other app.route lines):
app.route("/api/${plural}", ${toCamelCase(plural)}Routes);
`;
}

// ─── Frontend API Service ────────────────────────────────────────────────────
function genFrontendApi({ camel, plural }) {
    return `// Add this to frontend/src/services/api.js:

export const ${camel}Api = {
    getAll: (params) => apiClient.get("/${plural}", { params }),
    create: (data) => apiClient.post("/${plural}", data),
    show: (id) => apiClient.get(\`/${plural}/\${id}\`),
    update: (id, data) => apiClient.put(\`/${plural}/\${id}\`, data),
    remove: (id) => apiClient.delete(\`/${plural}/\${id}\`),
};
`;
}

// ─── Frontend Hook ───────────────────────────────────────────────────────────
function genFrontendHook({ pascal, camel, UPPER_KEY, plural }) {
    return `import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ${camel}Api } from "@/services/api";
import { toast } from "@/utils/toast";
import { parseApiErrors } from "@/utils/validation";

const ${UPPER_KEY}_KEY = "${plural}";

export function use${pascal}({ page = 1, limit = 10, search = "" } = {}) {
    return useQuery({
        queryKey: [${UPPER_KEY}_KEY, { page, limit, search }],
        queryFn: async () => {
            const { data } = await ${camel}Api.getAll({ page, limit, search });
            return data;
        },
        placeholderData: (previousData) => previousData,
    });
}

export function useCreate${pascal}() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data) => ${camel}Api.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [${UPPER_KEY}_KEY] });
            toast.success("${pascal} created successfully");
        },
        onError: (error) => {
            const resData = error.response?.data;
            toast.validationError(resData?.message || "Something went wrong.", resData?.errors);
        },
    });
}

export function useUpdate${pascal}() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }) => ${camel}Api.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [${UPPER_KEY}_KEY] });
            toast.success("${pascal} updated successfully");
        },
        onError: (error) => {
            const resData = error.response?.data;
            toast.validationError(resData?.message || "Something went wrong.", resData?.errors);
        },
    });
}

export function useDelete${pascal}() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => ${camel}Api.remove(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [${UPPER_KEY}_KEY] });
            toast.success("${pascal} deleted successfully");
        },
        onError: (error) => {
            const resData = error.response?.data;
            toast.validationError(resData?.message || "Something went wrong.", resData?.errors);
        },
    });
}
`;
}

// ─── Frontend Page ───────────────────────────────────────────────────────────
function genFrontendPage({ pascal, camel, columns }) {
    const validCols = columns.filter((c) => c.title.trim() && c.field.trim());
    const camelFields = validCols.map((c) => ({ ...c, camelField: toCamelCase(c.field) }));

    const initialValues = camelFields.map((c) => `    ${c.camelField}: ""`).join(",\n");

    const validationRules = camelFields
        .filter((c) => c.validator.includes("required"))
        .map((c) => `    ${c.camelField}: { required: "${c.title} is required" },`)
        .join("\n");

    const thHeaders = camelFields.map((c) => `                                        <th>${c.title}</th>`).join("\n");

    const tdCells = camelFields
        .map((c) => {
            if (c.type === "textarea") {
                return `                                                <td>{row.${c.camelField}?.length > 60 ? row.${c.camelField}.substring(0, 60) + "..." : row.${c.camelField}}</td>`;
            }
            if (c.type === "boolean") {
                return `                                                <td className="text-center">
                                                    <span className={\`badge \${row.${c.camelField} ? "badge-success" : "badge-secondary"}\`}>
                                                        {row.${c.camelField} ? "Yes" : "No"}
                                                    </span>
                                                </td>`;
            }
            return `                                                <td>{row.${c.camelField}}</td>`;
        })
        .join("\n");

    const editSetValues = camelFields.map((c) => `            ${c.camelField}: row.${c.camelField} || "",`).join("\n");

    const formInputs = camelFields
        .map((c) => {
            if (c.type === "textarea") {
                return `                                <TextareaValidation label="${c.title}" name="${c.camelField}" value={formData.${c.camelField}} onChange={handleChange} error={errors.${c.camelField}} />`;
            }
            if (c.type === "select") {
                return `                                <SelectValidation label="${c.title}" name="${c.camelField}" value={formData.${c.camelField}} onChange={handleChange} error={errors.${c.camelField}} options={${c.camelField}Options} />`;
            }
            if (c.type === "boolean") {
                return `                                <CheckboxValidation label="${c.title}" name="${c.camelField}" checked={formData.${c.camelField}} onChange={(e) => handleChange({ target: { name: "${c.camelField}", value: e.target.checked } })} error={errors.${c.camelField}} />`;
            }
            if (c.type === "file") {
                return `                                <FileValidation label="${c.title}" name="${c.camelField}" onChange={handleChange} error={errors.${c.camelField}} />`;
            }
            const inputType = c.type === "email" ? "email" : c.type === "password" ? "password" : c.type === "number" ? "number" : c.type === "date" ? "date" : "text";
            return `                                <InputValidation label="${c.title}" name="${c.camelField}" type="${inputType}" value={formData.${c.camelField}} onChange={handleChange} error={errors.${c.camelField}} />`;
        })
        .join("\n");

    const colSpan = camelFields.length + 2; // +2 for No + Action

    // Determine which extra imports are needed
    const hasSelect = camelFields.some((c) => c.type === "select");
    const hasBoolean = camelFields.some((c) => c.type === "boolean");
    const hasFile = camelFields.some((c) => c.type === "file");

    const extraImports = [hasSelect ? `import SelectValidation from "@/pages/Layout/Components/SelectValidation";` : null, hasBoolean ? `import CheckboxValidation from "@/pages/Layout/Components/CheckboxValidation";` : null, hasFile ? `import FileValidation from "@/pages/Layout/Components/FileValidation";` : null].filter(Boolean).join("\n");

    // Generate option constants for select fields
    const selectOptionsConsts = camelFields
        .filter((c) => c.type === "select")
        .map(
            (c) => `// TODO: Replace with your actual options data
const ${c.camelField}Options = [
    { value: "option1", label: "Option 1" },
    { value: "option2", label: "Option 2" },
    { value: "option3", label: "Option 3" },
];`
        )
        .join("\n\n");

    return `import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Case from "@/components/Case";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useForm } from "@/hooks/useForm";
import { usePagination } from "@/hooks/usePagination";
import { use${pascal}, useCreate${pascal}, useUpdate${pascal}, useDelete${pascal} } from "@/hooks/use${pascal}";
import { validateForm, parseApiErrors } from "@/utils/validation";
import { toast } from "@/utils/toast";
import InputValidation from "@/pages/Layout/Components/InputValidation";
import TextareaValidation from "@/pages/Layout/Components/TextareaValidation";
import Pagination from "@/pages/Layout/Components/Pagination";
import AddButton from "@/pages/Layout/Components/AddButton";
import SearchEntries from "@/pages/Layout/Components/SearchEntries";
import ModalFooter from "@/pages/Layout/Components/ModalFooter";
import ModalHeader from "@/pages/Layout/Components/ModalHeader";
${extraImports ? extraImports + "\n" : ""}
${selectOptionsConsts ? selectOptionsConsts + "\n" : ""}

const INITIAL_VALUES = {
${initialValues}
};

const VALIDATION_RULES = {
${validationRules}
};

export default function ${pascal}() {
    useDocumentTitle("${pascal}");
    const navigate = useNavigate();

    const pagination = usePagination();

    const {
        data: queryData,
        isLoading,
        isError,
    } = use${pascal}({
        page: pagination.currentPage,
        limit: pagination.perPage,
        search: pagination.debouncedSearch,
    });

    const rows = queryData?.data ?? [];
    const totalPages = queryData?.meta?.totalPages ?? 1;
    const totalRows = queryData?.meta?.total ?? 0;

    const createMutation = useCreate${pascal}();
    const updateMutation = useUpdate${pascal}();
    const deleteMutation = useDelete${pascal}();

    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);

    const { formData, errors, handleChange, isValid, reset, setValues, setErrors } = useForm(INITIAL_VALUES, (data) => validateForm(data, VALIDATION_RULES));

    const isMutating = createMutation.isPending || updateMutation.isPending;

    const handleAdd = () => {
        setIsEditing(false);
        setEditId(null);
        reset();
    };

    const handleEdit = (row) => {
        setIsEditing(true);
        setEditId(row.id);
        setValues({
${editSetValues}
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!isValid()) return;

        const onSuccess = () => {
            $(".modal").modal("hide");
            reset();
        };

        const onError = (error) => {
            const resData = error.response?.data;
            if (resData?.errors && Array.isArray(resData.errors)) {
                const { formErrors } = parseApiErrors(resData);
                setErrors((prev) => ({ ...prev, ...formErrors }));
            }
        };

        if (isEditing) {
            updateMutation.mutate({ id: editId, data: formData }, { onSuccess, onError });
        } else {
            createMutation.mutate(formData, { onSuccess, onError });
        }
    };

    const handleConfirmDelete = async (id) => {
        const result = await toast.confirmDelete();
        if (result.isConfirmed) {
            deleteMutation.mutate(id);
        }
    };

    if (isError) {
        navigate("/403");
        return null;
    }

    if (isLoading) {
        return (
            <Case>
                <div className="section-header px-4 tw-rounded-none tw-shadow-md tw-shadow-gray-200 lg:tw-rounded-lg">
                    <h1 className="mb-1 tw-text-lg">Loading...</h1>
                </div>
            </Case>
        );
    }

    return (
        <Case>
            <div className="section-header px-4 tw-rounded-none tw-shadow-md tw-shadow-gray-200 lg:tw-rounded-lg">
                <h1 className="mb-1 tw-text-lg">${pascal}</h1>
            </div>

            <div className="section-body">
                <div className="card">
                    <h3>Table ${pascal}</h3>
                    <div className="card-body px-0">
                        <SearchEntries showing={pagination.perPage} handleShow={pagination.handlePerPageChange} searchTerm={pagination.search} handleSearch={pagination.handleSearch} />
                        <div className="table-responsive tw-max-h-96">
                            <table>
                                <thead className="tw-sticky tw-top-0">
                                    <tr className="tw-text-gray-700">
                                        <th width="8%" className="text-center">No</th>
${thHeaders}
                                        <th className="text-center"><i className="fas fa-cog"></i></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.length > 0 ? (
                                        rows.map((row, index) => (
                                            <tr key={row.id}>
                                                <td className="text-center">{(pagination.currentPage - 1) * pagination.perPage + index + 1}</td>
${tdCells}
                                                <td className="text-center">
                                                    <button onClick={() => handleEdit(row)} className="btn btn-primary mr-1" data-toggle="modal" data-target="#formDataModal">
                                                        <i className="fas fa-edit"></i>
                                                    </button>
                                                    <button onClick={() => handleConfirmDelete(row.id)} className="btn btn-danger">
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="${colSpan}" className="text-center">No data available in the table</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <Pagination currentPage={pagination.currentPage} showing={pagination.perPage} totalRows={totalRows} totalPages={totalPages} handlePageChange={pagination.handlePageChange} />
                    </div>
                </div>
                <AddButton handleAdd={handleAdd} />
            </div>

            {/* Modal */}
            <div className="modal fade" id="formDataModal" aria-labelledby="formDataModalLabel" aria-hidden="true">
                <div className="modal-dialog">
                    <div className="modal-content">
                        <ModalHeader isEditing={isEditing} />
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
${formInputs}
                            </div>
                            <ModalFooter isSubmitting={isMutating} />
                        </form>
                    </div>
                </div>
            </div>
        </Case>
    );
}
`;
}

// ─── Router & Nav snippets ───────────────────────────────────────────────────
function genRouterSnippet({ pascal, plural }) {
    return `// Add to frontend/src/components/Router.jsx:

// 1. Import at top:
import ${pascal} from "@/pages/${pascal}/${pascal}";

// 2. Add route inside <Route element={<MainLayout />}>:
<Route path="/${plural}" element={<${pascal} />} />
`;
}

function genNavSnippet({ pascal, plural }) {
    return `// Add this <NavItem> inside the <ul> in Navigation.jsx:

<NavItem path="/${plural}" active={isActive("/${plural}")}>
    <i className="fas fa-database"></i>
    <span>${pascal}</span>
</NavItem>
`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// HELPERS: Type Mapping
// ═══════════════════════════════════════════════════════════════════════════════

function mapPrismaType(type) {
    const map = { text: "String", email: "String", password: "String", textarea: "String", number: "Int", date: "DateTime", boolean: "Boolean", select: "String", file: "String" };
    return map[type] || "String";
}

function mapZodType(col) {
    const validators = col.validator
        .split("|")
        .map((v) => v.trim())
        .filter(Boolean);
    let chain = "";

    switch (col.type) {
        case "number":
            chain = "z.coerce.number()";
            if (validators.some((v) => v.startsWith("min:"))) {
                const min = validators.find((v) => v.startsWith("min:")).split(":")[1];
                chain += `.min(${min})`;
            }
            if (validators.some((v) => v.startsWith("max:"))) {
                const max = validators.find((v) => v.startsWith("max:")).split(":")[1];
                chain += `.max(${max})`;
            }
            return chain;
        case "date":
            return "z.coerce.date()";
        case "boolean":
            return "z.boolean()";
        case "email":
            return 'z.string().email("Invalid email format")';
        default: {
            chain = "z.string()";
            if (validators.includes("required")) {
                chain += `.min(1, "${col.title} is required")`;
            }
            if (validators.some((v) => v.startsWith("max:"))) {
                const max = validators.find((v) => v.startsWith("max:")).split(":")[1];
                chain += `.max(${max})`;
            }
            if (validators.some((v) => v.startsWith("min:"))) {
                const min = validators.find((v) => v.startsWith("min:")).split(":")[1];
                chain += `.min(${min})`;
            }
            return chain;
        }
    }
}

function mapTsType(type) {
    const map = { text: "string", email: "string", password: "string", textarea: "string", number: "number", date: "Date", boolean: "boolean", select: "string", file: "string" };
    return map[type] || "string";
}

function mapDefaultValue(type) {
    const map = { text: "undefined", email: "undefined", password: "undefined", textarea: "undefined", number: "0", date: "undefined", boolean: "false", select: "undefined", file: "undefined" };
    return map[type] || "undefined";
}

// ═══════════════════════════════════════════════════════════════════════════════
// HELPERS: String Transforms
// ═══════════════════════════════════════════════════════════════════════════════

function toPascalCase(str) {
    return str.replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : "")).replace(/^./, (c) => c.toUpperCase());
}

function toCamelCase(str) {
    const pascal = toPascalCase(str);
    return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

function toKebabCase(str) {
    return str
        .replace(/([a-z])([A-Z])/g, "$1-$2")
        .replace(/[_\s]+/g, "-")
        .toLowerCase();
}

function toSnakeCase(str) {
    return str
        .replace(/([a-z])([A-Z])/g, "$1_$2")
        .replace(/[-\s]+/g, "_")
        .toLowerCase();
}

function pluralize(str) {
    if (str.endsWith("s")) return str + "es";
    if (str.endsWith("y") && !/[aeiou]y$/.test(str)) return str.slice(0, -1) + "ies";
    return str + "s";
}
