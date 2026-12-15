export interface StudyMaterial {
  id: string;
  subjectId: string;
  subjectLabel: string;
  title: string;
  summary: string;
  readTime: string;
  difficulty: 'Core' | 'Intermediate' | 'Advanced';
  imageUrl?: string;
  keyTakeaways: string[];
  formulasOrComplexity: { label: string; value: string }[];
  codeExample?: {
    language: string;
    caption: string;
    code: string;
  };
}

export interface ExamQuestion {
  id: string;
  subjectId: string;
  subjectLabel: string;
  difficulty: 'Core' | 'Intermediate' | 'Advanced';
  question: string;
  hint: string;
  answer: string;
  keyPoints: string[];
}

export const SUBJECT_FILTERS = [
  { id: 'all', label: 'All Subjects' },
  { id: 'dsa', label: 'DSA' },
  { id: 'cpp', label: 'C++' },
  { id: 'python', label: 'Python' },
  { id: 'dbms', label: 'DBMS' },
  { id: 'aiml', label: 'AI & ML' },
  { id: 'math', label: 'Eng. Math' },
] as const;

export const STUDY_MATERIALS: StudyMaterial[] = [
  {
    id: 'dsa-trees-graphs',
    subjectId: 'dsa',
    subjectLabel: 'Data Structures & Algorithms',
    title: 'Trees, Graphs & Shortest-Path Traversals',
    summary:
      'Master BFS, DFS, Topological Sort, and Dijkstra invariants with tight asymptotic complexity bounds for interviews and semester finals.',
    readTime: '12 min guide',
    difficulty: 'Intermediate',
    imageUrl: '/src/assets/images/subject_dsa_algorithms_1797355331973.jpg',
    keyTakeaways: [
      'Use BFS for unweighted shortest paths and level-order tree processing in O(V + E) time.',
      'Apply Kahn’s algorithm or post-order DFS reversal for DAG topological ordering and cycle checks.',
      'Dijkstra requires non-negative edge weights and runs in O((V + E) log V) with a binary min-heap.',
      'Maintain visited sets upon enqueuing—not dequeuing—to prevent duplicate queue explosions.',
    ],
    formulasOrComplexity: [
      { label: 'BFS / DFS Traversal', value: 'O(V + E) time · O(V) space' },
      { label: 'Dijkstra (Min-Heap)', value: 'O((V + E) log V) time' },
      { label: 'Balanced BST Search', value: 'O(log n) worst-case' },
    ],
    codeExample: {
      language: 'cpp',
      caption: 'Dijkstra shortest path using C++ priority_queue',
      code: `vector<int> dijkstra(int n, const vector<vector<pair<int,int>>>& adj, int src) {
  const int INF = 1e9;
  vector<int> dist(n, INF);
  priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
  dist[src] = 0;
  pq.push({0, src});

  while (!pq.empty()) {
    auto [d, u] = pq.top();
    pq.pop();
    if (d > dist[u]) continue;
    for (auto [v, w] : adj[u]) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        pq.push({dist[v], v});
      }
    }
  }
  return dist;
}`,
    },
  },
  {
    id: 'dsa-dp-patterns',
    subjectId: 'dsa',
    subjectLabel: 'Data Structures & Algorithms',
    title: 'Dynamic Programming State Transitions',
    summary:
      'Decompose overlapping subproblems into crisp state definitions, base cases, and rolling-array space optimizations.',
    readTime: '14 min guide',
    difficulty: 'Advanced',
    keyTakeaways: [
      'Identify the minimal state tuple (index, remaining capacity, or prev choice) before coding transitions.',
      'Convert 2D knapsack tables into 1D arrays by iterating capacity backwards for 0/1 choices.',
      'Use monotonic deque or binary search to reduce O(n^2) LIS and range DP bottlenecks to O(n log n).',
    ],
    formulasOrComplexity: [
      { label: '0/1 Knapsack', value: 'O(N · W) time · O(W) space' },
      { label: 'Longest Increasing Subseq', value: 'O(N log N) patience sort' },
      { label: 'Edit Distance', value: 'O(M · N) time · O(min(M, N))' },
    ],
    codeExample: {
      language: 'python',
      caption: 'Space-optimized 0/1 Knapsack in Python',
      code: `def knapsack_max_value(weights: list[int], values: list[int], capacity: int) -> int:
    dp = [0] * (capacity + 1)
    for w, val in zip(weights, values):
        for cap in range(capacity, w - 1, -1):
            dp[cap] = max(dp[cap], dp[cap - w] + val)
    return dp[capacity]`,
    },
  },
  {
    id: 'dbms-indexing-acid',
    subjectId: 'dbms',
    subjectLabel: 'Database Management Systems',
    title: 'B+ Tree Indexing, Normalization & ACID',
    summary:
      'Understand transaction isolation anomalies, lossless join decompositions up to BCNF, and how B+ trees minimize disk I/O.',
    readTime: '11 min guide',
    difficulty: 'Core',
    imageUrl: '/src/assets/images/subject_dbms_systems_1797355331819.jpg',
    keyTakeaways: [
      'ACID guarantees Atomicity (undo logs), Consistency (constraints), Isolation (MVCC / 2PL), and Durability (WAL).',
      'B+ trees keep all record pointers in doubly-linked leaf pages, making range scans sequential and fast.',
      'BCNF eliminates all non-trivial functional dependencies where the determinant is not a superkey.',
      'Always evaluate composite index column order using equality predicates before range predicates.',
    ],
    formulasOrComplexity: [
      { label: 'B+ Tree Lookup', value: 'O(log_B N) disk reads' },
      { label: '3NF vs BCNF', value: 'BCNF: X -> Y implies X is superkey' },
      { label: 'Serializable Isolation', value: 'Prevents dirty, phantom & skew' },
    ],
    codeExample: {
      language: 'sql',
      caption: 'Covering composite index for student enrollment queries',
      code: `CREATE INDEX idx_enrollment_term_grade
ON enrollments (term_code, student_id)
INCLUDE (credits, grade_points);

SELECT student_id, SUM(credits * grade_points) / SUM(credits) AS sgpa
FROM enrollments
WHERE term_code = '2026-FALL'
GROUP BY student_id;`,
    },
  },
  {
    id: 'aiml-optimization-transformers',
    subjectId: 'aiml',
    subjectLabel: 'AI & Machine Learning',
    title: 'Gradient Optimization & Attention Mechanics',
    summary:
      'Bridge loss landscape curvature, bias-variance decomposition, AdamW momentum, and scaled dot-product self-attention.',
    readTime: '15 min guide',
    difficulty: 'Advanced',
    imageUrl: '/src/assets/images/subject_ai_ml_1797355331706.jpg',
    keyTakeaways: [
      'Total expected squared error decomposes into Bias^2 + Variance + Irreducible Noise.',
      'Scaling dot-product logits by 1 / sqrt(d_k) prevents softmax saturation and vanishing attention gradients.',
      'AdamW decouples L2 weight decay from adaptive second-moment scaling for stable generalization.',
    ],
    formulasOrComplexity: [
      { label: 'Scaled Dot-Product', value: 'softmax((QK^T) / sqrt(d_k)) V' },
      { label: 'Cross-Entropy Loss', value: '-sum(y_i * log(p_i))' },
      { label: 'Attention Cost', value: 'O(L^2 · d) sequence length L' },
    ],
    codeExample: {
      language: 'python',
      caption: 'Vectorized scaled dot-product attention in NumPy',
      code: `import numpy as np

def scaled_attention(Q: np.ndarray, K: np.ndarray, V: np.ndarray) -> np.ndarray:
    d_k = Q.shape[-1]
    scores = (Q @ K.swapaxes(-1, -2)) / np.sqrt(d_k)
    scores -= scores.max(axis=-1, keepdims=True)
    weights = np.exp(scores) / np.exp(scores).sum(axis=-1, keepdims=True)
    return weights @ V`,
    },
  },
  {
    id: 'cpp-modern-memory',
    subjectId: 'cpp',
    subjectLabel: 'C++ Programming',
    title: 'RAII, Move Semantics & STL Containers',
    summary:
      'Write leak-free modern C++20 code using unique_ptr, move constructors, std::span, and cache-friendly contiguous vectors.',
    readTime: '10 min guide',
    difficulty: 'Core',
    keyTakeaways: [
      'Bind resource lifetime to stack object scope (RAII) so exceptions never leak heap memory or file handles.',
      'Prefer std::vector over std::list for spatial locality unless stable iterator invalidation rules demand nodes.',
      'Mark move constructors noexcept so std::vector reallocations move instead of copying elements.',
    ],
    formulasOrComplexity: [
      { label: 'vector::push_back', value: 'O(1) amortized' },
      { label: 'unordered_map lookup', value: 'O(1) avg · O(N) worst' },
      { label: 'map / set lookup', value: 'O(log N) Red-Black Tree' },
    ],
    codeExample: {
      language: 'cpp',
      caption: 'Zero-overhead RAII wrapper and move-enabled buffer',
      code: `class StudyBuffer {
  std::unique_ptr<double[]> data_;
  std::size_t size_;
public:
  explicit StudyBuffer(std::size_t n)
    : data_(std::make_unique<double[]>(n)), size_(n) {}
  StudyBuffer(StudyBuffer&&) noexcept = default;
  StudyBuffer& operator=(StudyBuffer&&) noexcept = default;
  double& operator[](std::size_t i) { return data_[i]; }
};`,
    },
  },
  {
    id: 'python-internals-async',
    subjectId: 'python',
    subjectLabel: 'Python Programming',
    title: 'Generators, Decorators & Async Concurrency',
    summary:
      'Stream large datasets with lazy iterators, build composable decorators with functools.wraps, and orchestrate I/O with asyncio.',
    readTime: '9 min guide',
    difficulty: 'Intermediate',
    keyTakeaways: [
      'Generator expressions evaluate lazily in O(1) memory instead of materializing full intermediate lists.',
      'Use @functools.wraps(fn) inside custom decorators to preserve function signatures and docstrings.',
      'Use asyncio.gather for concurrent I/O-bound tasks; use ProcessPoolExecutor for CPU-bound tasks beyond the GIL.',
    ],
    formulasOrComplexity: [
      { label: 'dict / set lookup', value: 'O(1) average hash table' },
      { label: 'Timsort (sorted)', value: 'O(N log N) stable hybrid' },
      { label: 'Generator memory', value: 'O(1) per yielded item' },
    ],
    codeExample: {
      language: 'python',
      caption: 'Lazy batch chunking generator with typing',
      code: `from collections.abc import Iterator, Iterable
from typing import TypeVar

T = TypeVar("T")

def batched(iterable: Iterable[T], size: int) -> Iterator[list[T]]:
    batch: list[T] = []
    for item in iterable:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch`,
    },
  },
  {
    id: 'math-linear-prob',
    subjectId: 'math',
    subjectLabel: 'Engineering Mathematics',
    title: 'Eigenvalues, SVD & Bayesian Probability',
    summary:
      'Connect spectral decomposition, matrix rank, and Bayes posterior updates directly to engineering systems and ML foundations.',
    readTime: '11 min guide',
    difficulty: 'Core',
    keyTakeaways: [
      'Symmetric real matrices always have real eigenvalues and mutually orthogonal eigenvectors (Spectral Theorem).',
      'Singular Value Decomposition A = U Sigma V^T generalizes eigendecomposition to any rectangular m x n matrix.',
      'Bayes rule updates prior belief P(H) with likelihood P(E|H) normalized by total marginal evidence P(E).',
    ],
    formulasOrComplexity: [
      { label: 'Characteristic Eqn', value: 'det(A - lambda * I) = 0' },
      { label: 'Bayes Theorem', value: 'P(A|B) = P(B|A)P(A) / P(B)' },
      { label: 'Rank-Nullity', value: 'rank(A) + nullity(A) = n' },
    ],
  },
];

export const EXAM_QUESTIONS: ExamQuestion[] = [
  {
    id: 'q-dsa-1',
    subjectId: 'dsa',
    subjectLabel: 'DSA',
    difficulty: 'Intermediate',
    question: 'Why does Dijkstra’s algorithm fail on graphs with negative edge weights, and what replaces it?',
    hint: 'Think about the greedy invariant when popping the minimum distance vertex from the heap.',
    answer:
      'Dijkstra assumes that once a vertex u is popped with the smallest tentative distance, no future path through other unvisited vertices can shorten dist[u]. A negative edge later in the graph can violate this monotonicity. Use Bellman-Ford in O(VE) time (which also detects negative cycles) or SPFA when negative weights exist.',
    keyPoints: [
      'Greedy finalization invariant breaks under negative edges',
      'Bellman-Ford relaxes all E edges V - 1 times',
      'V-th relaxation pass detects negative-weight cycles',
    ],
  },
  {
    id: 'q-dsa-2',
    subjectId: 'dsa',
    subjectLabel: 'DSA',
    difficulty: 'Core',
    question: 'Explain the time complexity difference between QuickSort and MergeSort in practice vs worst case.',
    hint: 'Compare cache locality, pivot partitioning, and auxiliary memory allocation.',
    answer:
      'MergeSort guarantees O(N log N) worst-case time and stability but allocates O(N) auxiliary memory. QuickSort has an O(N^2) worst case on adversarial pivots, yet randomized or median-of-three QuickSort achieves O(N log N) expected time in-place with superior CPU cache locality.',
    keyPoints: [
      'MergeSort: deterministic O(N log N), stable, O(N) extra space',
      'QuickSort: in-place O(log N) stack average, cache-friendly',
      'Introsort switches to HeapSort if recursion depth exceeds 2 log N',
    ],
  },
  {
    id: 'q-dbms-1',
    subjectId: 'dbms',
    subjectLabel: 'DBMS',
    difficulty: 'Intermediate',
    question: 'What is the difference between a clustered B+ tree index and a non-clustered secondary index?',
    hint: 'Consider how physical data rows are ordered on disk pages.',
    answer:
      'A clustered index determines the physical storage order of table rows on disk (so a table can have only one clustered index). A non-clustered secondary index stores sorted index keys separately with pointers (primary key or row ID) back to the heap or clustered index, causing an extra lookup unless covered.',
    keyPoints: [
      'Only 1 clustered index per table',
      'Secondary index leaf stores pointer / clustering key',
      'Covering indexes include queried columns to avoid bookmark lookups',
    ],
  },
  {
    id: 'q-dbms-2',
    subjectId: 'dbms',
    subjectLabel: 'DBMS',
    difficulty: 'Advanced',
    question: 'Distinguish between Phantom Reads and Non-Repeatable Reads in SQL transaction isolation levels.',
    hint: 'One concerns existing modified rows; the other concerns newly inserted or deleted rows matching a range predicate.',
    answer:
      'A Non-Repeatable Read occurs when Transaction A reads the same row twice and sees different values because Transaction B updated and committed it in between. A Phantom Read occurs when Transaction A re-runs a range query (WHERE credits > 3) and sees new rows inserted/committed by Transaction B. Repeatable Read locks existing rows; Serializable (or range/gap locks) prevents phantoms.',
    keyPoints: [
      'Non-repeatable read: UPDATE on existing row between reads',
      'Phantom read: INSERT/DELETE changing result set cardinality',
      'MVCC snapshot isolation prevents non-repeatable reads natively',
    ],
  },
  {
    id: 'q-cpp-1',
    subjectId: 'cpp',
    subjectLabel: 'C++',
    difficulty: 'Core',
    question: 'Why must a polymorphic base class declare a virtual destructor in C++?',
    hint: 'Trace what happens when deleting a Derived instance through a Base* pointer.',
    answer:
      'If a Base* pointing to a Derived object is deleted without a virtual destructor, C++ invokes only ~Base() via static dispatch, skipping ~Derived() and causing undefined behavior and resource leaks. Declaring virtual ~Base() = default ensures dynamic dispatch destroys the derived object completely.',
    keyPoints: [
      'Static dispatch calls ~Base() only when non-virtual',
      'Virtual destructor triggers vtable dispatch to ~Derived() first',
      'Follow the Rule of Zero or Rule of Five when defining destructors',
    ],
  },
  {
    id: 'q-python-1',
    subjectId: 'python',
    subjectLabel: 'Python',
    difficulty: 'Intermediate',
    question: 'How does Python’s Global Interpreter Lock (GIL) affect multithreading vs multiprocessing?',
    hint: 'Separate CPU-bound bytecode execution from blocking I/O syscalls.',
    answer:
      'The GIL allows only one thread to execute Python bytecode at a time inside a single CPython process, limiting CPU-bound speedups with threading. However, threads release the GIL during blocking I/O (network, disk) and NumPy C extensions. Use multiprocessing for CPU-bound parallelism and threading/asyncio for I/O.',
    keyPoints: [
      'Single-thread bytecode lock in standard CPython',
      'Released during I/O syscalls and native C compute blocks',
      'multiprocessing bypasses GIL using separate memory spaces',
    ],
  },
  {
    id: 'q-aiml-1',
    subjectId: 'aiml',
    subjectLabel: 'AI & ML',
    difficulty: 'Intermediate',
    question: 'When should you prefer Precision-Recall AUC over ROC-AUC for evaluating a classifier?',
    hint: 'Consider severe class imbalance such as 0.5% positive fraud or disease cases.',
    answer:
      'ROC-AUC plots TPR vs FPR, where the False Positive Rate denominator (TN + FP) is dominated by huge numbers of true negatives in imbalanced datasets, making ROC look overly optimistic. Precision-Recall AUC focuses strictly on the positive class (Precision = TP / (TP + FP)), exposing false-positive degradation clearly.',
    keyPoints: [
      'FPR is insensitive when negatives vastly outnumber positives',
      'PR curves directly measure positive prediction quality',
      'Baseline PR-AUC equals the positive class prevalence rate',
    ],
  },
  {
    id: 'q-math-1',
    subjectId: 'math',
    subjectLabel: 'Eng. Math',
    difficulty: 'Core',
    question: 'What geometric property do eigenvectors of a real symmetric matrix possess, and why does PCA rely on it?',
    hint: 'Think about the covariance matrix X^T X and orthogonal principal axes.',
    answer:
      'Any real symmetric matrix A = A^T has real eigenvalues and eigenvectors corresponding to distinct eigenvalues that are mutually orthogonal. Because a sample covariance matrix is symmetric and positive semi-definite, its eigenvectors form an orthogonal basis of uncorrelated principal directions ordered by variance.',
    keyPoints: [
      'Covariance matrix is always symmetric and positive semi-definite',
      'Spectral decomposition yields orthogonal principal axes',
      'Largest eigenvalues capture maximum variance directions',
    ],
  },
];
