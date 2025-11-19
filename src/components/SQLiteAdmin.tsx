import { createSignal, createEffect, For, Show } from 'solid-js';
import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';

interface Table {
  name: string;
  sql: string;
}

interface Row {
  [key: string]: any;
}

export default function SQLiteAdmin() {
  const [SQL, setSQL] = createSignal<SqlJsStatic | null>(null);
  const [db, setDb] = createSignal<Database | null>(null);
  const [tables, setTables] = createSignal<Table[]>([]);
  const [selectedTable, setSelectedTable] = createSignal<string>('');
  const [rows, setRows] = createSignal<Row[]>([]);
  const [columns, setColumns] = createSignal<string[]>([]);
  const [query, setQuery] = createSignal<string>('');
  const [queryResult, setQueryResult] = createSignal<any>(null);
  const [loading, setLoading] = createSignal<boolean>(true);
  const [error, setError] = createSignal<string>('');

  // Initialize SQL.js
  createEffect(async () => {
    try {
      const sqlPromise = initSqlJs({
        locateFile: (file) => `https://sql.js.org/dist/${file}`,
      });
      const sql = await sqlPromise;
      setSQL(sql);

      // Create empty database or load from file
      const database = new sql.Database();
      setDb(database);

      // Create sample table
      database.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      database.run(`
        INSERT OR IGNORE INTO users (name, email) VALUES
        ('João Silva', 'joao@example.com'),
        ('Maria Santos', 'maria@example.com'),
        ('Pedro Costa', 'pedro@example.com')
      `);

      loadTables();
      setLoading(false);
    } catch (err) {
      setError('Erro ao inicializar SQL.js: ' + err);
      setLoading(false);
    }
  });

  const loadTables = () => {
    const database = db();
    if (!database) return;

    const result = database.exec(
      "SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
    );

    if (result.length > 0) {
      const tableList: Table[] = result[0].values.map((row) => ({
        name: row[0] as string,
        sql: row[1] as string,
      }));
      setTables(tableList);
    }
  };

  const loadTableData = (tableName: string) => {
    const database = db();
    if (!database) return;

    setSelectedTable(tableName);
    setError('');

    try {
      const result = database.exec(`SELECT * FROM ${tableName}`);

      if (result.length > 0) {
        const cols = result[0].columns;
        const data = result[0].values.map((row) => {
          const rowObj: Row = {};
          cols.forEach((col, i) => {
            rowObj[col] = row[i];
          });
          return rowObj;
        });

        setColumns(cols);
        setRows(data);
      } else {
        setColumns([]);
        setRows([]);
      }
    } catch (err) {
      setError('Erro ao carregar dados: ' + err);
    }
  };

  const executeQuery = () => {
    const database = db();
    if (!database || !query()) return;

    setError('');
    setQueryResult(null);

    try {
      const result = database.exec(query());

      if (result.length > 0) {
        setQueryResult({
          columns: result[0].columns,
          rows: result[0].values,
        });
      } else {
        setQueryResult({ message: 'Query executada com sucesso! Nenhum resultado retornado.' });
      }

      loadTables();
      if (selectedTable()) {
        loadTableData(selectedTable());
      }
    } catch (err) {
      setError('Erro na query: ' + err);
    }
  };

  const exportDatabase = () => {
    const database = db();
    if (!database) return;

    const data = database.export();
    const blob = new Blob([data], { type: 'application/x-sqlite3' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `database_${Date.now()}.db`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importDatabase = (event: Event) => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !SQL()) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const arrayBuffer = e.target?.result as ArrayBuffer;
      const uint8Array = new Uint8Array(arrayBuffer);
      const newDb = new (SQL()!).Database(uint8Array);
      setDb(newDb);
      loadTables();
      setSelectedTable('');
      setRows([]);
      setColumns([]);
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div style={{ background: 'white', 'border-radius': '8px', padding: '20px', 'box-shadow': '0 2px 4px rgba(0,0,0,0.1)' }}>
      <Show when={loading()}>
        <div style={{ padding: '40px', 'text-align': 'center', color: '#666' }}>
          Carregando SQL.js...
        </div>
      </Show>

      <Show when={error()}>
        <div style={{ padding: '15px', background: '#ffebee', color: '#c62828', 'border-radius': '4px', 'margin-bottom': '20px' }}>
          ❌ {error()}
        </div>
      </Show>

      <Show when={!loading() && db()}>
        {/* Controls */}
        <div style={{ display: 'flex', gap: '10px', 'margin-bottom': '20px', 'flex-wrap': 'wrap' }}>
          <button onClick={exportDatabase} style={buttonStyle('#4CAF50')}>
            💾 Exportar DB
          </button>
          <label style={buttonStyle('#2196F3')}>
            📂 Importar DB
            <input type="file" accept=".db,.sqlite,.sqlite3" onChange={importDatabase} style={{ display: 'none' }} />
          </label>
        </div>

        {/* Tables List */}
        <div style={{ 'margin-bottom': '20px' }}>
          <h3 style={{ 'margin-bottom': '10px', color: '#333' }}>📚 Tabelas ({tables().length})</h3>
          <div style={{ display: 'flex', gap: '10px', 'flex-wrap': 'wrap' }}>
            <For each={tables()}>
              {(table) => (
                <button
                  onClick={() => loadTableData(table.name)}
                  style={{
                    ...buttonStyle('#673AB7'),
                    ...(selectedTable() === table.name ? { background: '#512DA8' } : {}),
                  }}
                >
                  {table.name}
                </button>
              )}
            </For>
          </div>
        </div>

        {/* Table Data */}
        <Show when={selectedTable()}>
          <div style={{ 'margin-bottom': '20px' }}>
            <h3 style={{ 'margin-bottom': '10px', color: '#333' }}>📊 Dados: {selectedTable()} ({rows().length} linhas)</h3>
            <div style={{ 'overflow-x': 'auto' }}>
              <Show
                when={rows().length > 0}
                fallback={<div style={{ padding: '20px', 'text-align': 'center', color: '#999' }}>Tabela vazia</div>}
              >
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <For each={columns()}>{(col) => <th style={thStyle}>{col}</th>}</For>
                    </tr>
                  </thead>
                  <tbody>
                    <For each={rows()}>
                      {(row) => (
                        <tr>
                          <For each={columns()}>{(col) => <td style={tdStyle}>{String(row[col] ?? '')}</td>}</For>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>
              </Show>
            </div>
          </div>
        </Show>

        {/* SQL Query */}
        <div style={{ 'margin-bottom': '20px' }}>
          <h3 style={{ 'margin-bottom': '10px', color: '#333' }}>💻 Executar SQL</h3>
          <textarea
            value={query()}
            onInput={(e) => setQuery(e.currentTarget.value)}
            placeholder="Digite seu SQL aqui... Ex: SELECT * FROM users WHERE name LIKE '%João%'"
            style={textareaStyle}
          />
          <button onClick={executeQuery} style={{ ...buttonStyle('#FF9800'), 'margin-top': '10px' }}>
            ▶️ Executar Query
          </button>
        </div>

        {/* Query Result */}
        <Show when={queryResult()}>
          <div style={{ 'margin-bottom': '20px' }}>
            <h3 style={{ 'margin-bottom': '10px', color: '#333' }}>✅ Resultado da Query</h3>
            <Show when={queryResult().message}>
              <div style={{ padding: '15px', background: '#e8f5e9', color: '#2e7d32', 'border-radius': '4px' }}>
                {queryResult().message}
              </div>
            </Show>
            <Show when={queryResult().columns}>
              <div style={{ 'overflow-x': 'auto' }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <For each={queryResult().columns}>{(col: string) => <th style={thStyle}>{col}</th>}</For>
                    </tr>
                  </thead>
                  <tbody>
                    <For each={queryResult().rows}>
                      {(row: any[]) => (
                        <tr>
                          <For each={row}>{(cell) => <td style={tdStyle}>{String(cell ?? '')}</td>}</For>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>
              </div>
            </Show>
          </div>
        </Show>
      </Show>
    </div>
  );
}

// Styles
const buttonStyle = (color: string) => ({
  padding: '10px 20px',
  background: color,
  color: 'white',
  border: 'none',
  'border-radius': '4px',
  cursor: 'pointer',
  'font-size': '14px',
  transition: 'opacity 0.3s',
  ':hover': { opacity: '0.8' },
});

const tableStyle = {
  width: '100%',
  'border-collapse': 'collapse' as const,
  'font-size': '14px',
};

const thStyle = {
  background: '#f5f5f5',
  padding: '12px',
  'text-align': 'left' as const,
  'border-bottom': '2px solid #ddd',
  'font-weight': 'bold' as const,
  color: '#333',
};

const tdStyle = {
  padding: '10px 12px',
  'border-bottom': '1px solid #eee',
};

const textareaStyle = {
  width: '100%',
  'min-height': '120px',
  padding: '12px',
  'border': '1px solid #ddd',
  'border-radius': '4px',
  'font-family': "'Courier New', monospace",
  'font-size': '14px',
  resize: 'vertical' as const,
};
