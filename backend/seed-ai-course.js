const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Applied AI Engineering Demo Course...');

  // 1. Check if course already exists and delete to allow clean re-run
  const existing = await prisma.course.findUnique({
    where: { slug: 'applied-ai-engineering' },
  });

  if (existing) {
    console.log('Found existing applied-ai-engineering course, replacing cleanly...');
    await prisma.course.delete({ where: { slug: 'applied-ai-engineering' } });
  }

  // 2. Create the Course
  const course = await prisma.course.create({
    data: {
      title: 'Applied AI Engineering & Large Language Models',
      slug: 'applied-ai-engineering',
      thumbnail: '/uploads/ai-course-cover.jpg',
      coverImage: '/uploads/ai-course-cover.jpg',
      shortDescription: 'A rigorous, systems-oriented masterclass on modern AI engineering: from transformer internals and embeddings to production RAG, vector indexes, and autonomous agent swarms.',
      description: 'This course is designed for software engineers, systems builders, and architects transitioning into applied artificial intelligence. Rather than treating models as opaque black boxes, we dissect the mathematical, algorithmic, and infrastructure principles required to build reliable, high-throughput, and production-grade AI systems.',
      category: 'Artificial Intelligence',
      difficulty: 'Intermediate to Advanced',
      duration: '6 Weeks · 18 Modules',
      learningObjectives: JSON.stringify([
        'Understand transformer self-attention mechanisms and latent space representations from first principles',
        'Build production-ready Retrieval-Augmented Generation (RAG) pipelines with hybrid search and vector databases',
        'Implement structured tool calling, ReAct reasoning loops, and multi-agent coordination state machines',
        'Evaluate, benchmark, and monitor LLM latency, cost, and hallucination rates in production environments'
      ]),
      status: 'published',
      availabilityMode: 'live',
      requirements: 'Python 3.10+, fundamental linear algebra, and basic familiarity with REST APIs.',
      version: '2.4',
      fileSize: 'Companion code repository included (GitHub)',
      sortOrder: 0,
      publishedAt: new Date(),
    },
  });

  console.log(`Created Course: ${course.title} (ID: ${course.id})`);

  // =========================================================================
  // PHASE 1: Foundations of Neural Networks & Transformers
  // =========================================================================
  const phase1 = await prisma.coursePhase.create({
    data: {
      courseId: course.id,
      title: 'Phase 1 — Foundations of Neural Networks & Transformers',
      slug: 'phase-1-neural-foundations',
      description: 'Master tokenization, dense vector embeddings, positional encodings, and the mathematical mechanics of multi-head self-attention.',
      sortOrder: 1,
      status: 'published',
    },
  });

  // Topic 1.1: Tokenization & Vector Embeddings
  const topic1_1 = await prisma.courseTopic.create({
    data: {
      courseId: course.id,
      phaseId: phase1.id,
      title: 'Tokenization & Vector Embeddings',
      slug: 'tokenization-and-embeddings',
      description: 'Explore how unstructured text is decomposed into discrete tokens, subword vocabularies, and projected into dense continuous vector spaces.',
      sortOrder: 1,
      status: 'published',
    },
  });

  // Subtopic 1.1.1: Byte-Pair Encoding
  const subtopic1_1_1 = await prisma.courseSubtopic.create({
    data: {
      topicId: topic1_1.id,
      title: 'Byte-Pair Encoding (BPE) & Vocabulary Craft',
      slug: 'bpe-and-vocabulary-craft',
      description: 'How algorithms like BPE and WordPiece handle morphology, out-of-vocabulary tokens, and compression ratios.',
      sortOrder: 1,
      status: 'published',
    },
  });

  await prisma.courseLesson.create({
    data: {
      subtopicId: subtopic1_1_1.id,
      title: 'Byte-Pair Encoding & Modern Tokenizer Architectures',
      slug: 'bpe-and-tokenizer-architectures',
      duration: '18 mins',
      excerpt: 'Dissecting the BPE merge algorithm, tokenizer training loops, and Unicode byte fallbacks.',
      videoUrl: 'https://www.youtube.com/watch?v=zduSFxRajkE',
      downloadUrl: '/uploads/300_SQL_Interview_Questions_-_Light_Theme.pdf',
      downloadLabel: 'Download Tokenizer Engineering Reference Sheet (PDF)',
      contentHtml: `
        <h2>The Bridge Between Text and Computation</h2>
        <p>Large language models do not process strings of English words, nor do they operate on raw characters directly. Instead, they ingest sequences of integer token identifiers that reference a fixed vocabulary $\\mathcal{V}$. The choice of tokenization algorithm fundamentally determines how efficiently a model represents concepts, how it handles code and punctuation, and its susceptibility to token-level adversarial attacks.</p>
        
        <h3>The Byte-Pair Encoding (BPE) Algorithm</h3>
        <p>Originally introduced as a data compression algorithm by Philip Gage in 1994, Byte-Pair Encoding was adapted for neural machine translation by Sennrich et al. in 2016 and subsequently adopted by GPT-2, GPT-4, and LLaMA.</p>
        <p>The training procedure proceeds as follows:</p>
        <ol>
          <li>Initialize the vocabulary with all individual UTF-8 bytes (256 base tokens) plus any designated special tokens (e.g., <code>&lt;|endoftext|&gt;</code>).</li>
          <li>Tokenize the entire training corpus into byte sequences.</li>
          <li>Count the co-occurrence frequency of all adjacent token pairs.</li>
          <li>Identify the most frequent pair $(t_i, t_j)$ and merge them into a single new vocabulary token $t_{\\text{new}}$.</li>
          <li>Repeat steps 3 and 4 until the vocabulary reaches the targeted budget size (e.g., 32,768, 50,257, or 100,000).</li>
        </ol>

        <h3>Minimal Python BPE Implementation</h3>
        <pre><code class="language-python">def get_stats(ids):
    counts = {}
    for pair in zip(ids, ids[1:]):
        counts[pair] = counts.get(pair, 0) + 1
    return counts

def merge(ids, pair, idx):
    newids = []
    i = 0
    while i &lt; len(ids):
        if i &lt; len(ids) - 1 and ids[i] == pair[0] and ids[i+1] == pair[1]:
            newids.append(idx)
            i += 2
        else:
            newids.append(ids[i])
            i += 1
    return newids

# Example training loop
text = "The quick brown fox jumps over the lazy dog. The quick fox."
tokens = list(text.encode("utf-8")) # raw bytes [0..255]
vocab_size = 276 # target 20 merges
merges = {} # (p0, p1) -> new_id

for i in range(vocab_size - 256):
    stats = get_stats(tokens)
    top_pair = max(stats, key=stats.get)
    idx = 256 + i
    tokens = merge(tokens, top_pair, idx)
    merges[top_pair] = idx
    print(f"Merged {top_pair} into {idx}")
</code></pre>

        <h3>Key Takeaways for Systems Engineers</h3>
        <ul>
          <li><strong>Compression Ratio:</strong> A larger vocabulary shortens the token sequence length for a given document, directly reducing transformer quadratic attention memory $O(N^2)$.</li>
          <li><strong>Digit & Space Handling:</strong> GPT-4 tokenizers separate digits and treat whitespaces deliberately so numerical arithmetic isn't split unpredictably across arbitrary syllables.</li>
        </ul>
      `,
      practiceQuestions: JSON.stringify([
        {
          question: "Why do modern LLMs use byte-level BPE rather than character-level tokenization?",
          options: [
            "It allows any arbitrary Unicode text to be represented without out-of-vocabulary (OOV) errors while keeping sequence lengths manageable",
            "It eliminates the need for vector embeddings entirely",
            "It makes neural attention run in linear time O(N)",
            "It automatically fixes grammar mistakes in input text"
          ],
          correctIndex: 0,
          explanation: "Byte-level BPE ensures 100% coverage of all UTF-8 characters via the 256 base byte tokens while compressing common words into single tokens."
        },
        {
          question: "What is the primary computational trade-off when expanding the tokenizer vocabulary size from 32K to 128K?",
          options: [
            "Training becomes 10x slower because attention heads shrink",
            "The model output projection matrix (vocab head) and embedding table consume significantly more GPU memory and parameters",
            "The model loses the ability to generate punctuation",
            "The model cannot process numbers greater than 100"
          ],
          correctIndex: 1,
          explanation: "The embedding matrix and final linear head scale linearly with vocabulary size: d_model * vocab_size parameters."
        }
      ]),
      sortOrder: 1,
      status: 'published',
    },
  });

  // Subtopic 1.1.2: Latent Spaces & Distance Metrics
  const subtopic1_1_2 = await prisma.courseSubtopic.create({
    data: {
      topicId: topic1_1.id,
      title: 'High-Dimensional Latent Spaces & Distance Metrics',
      slug: 'latent-spaces-and-distance-metrics',
      description: 'Geometry of high-dimensional embeddings: cosine similarity, dot product, Euclidean distance, and the curse of dimensionality.',
      sortOrder: 2,
      status: 'published',
    },
  });

  await prisma.courseLesson.create({
    data: {
      subtopicId: subtopic1_1_2.id,
      title: 'Latent Space Geometry & Vector Similarity',
      slug: 'latent-space-geometry-similarity',
      duration: '14 mins',
      excerpt: 'Understanding high-dimensional cosine angle metrics versus dot product in normalized vector spaces.',
      videoUrl: 'https://www.youtube.com/watch?v=wjZofJX0v4U',
      contentHtml: `
        <h2>Vectors as Semantic Coordinates</h2>
        <p>Embedding models map discrete entities (tokens, sentences, documents) into a dense, continuous vector space $\\mathbb{R}^d$, typically between 768 and 3072 dimensions. Within this space, geometric distance reflects semantic similarity.</p>
        
        <h3>Metric Comparison</h3>
        <table>
          <thead>
            <tr><th>Metric</th><th>Formula</th><th>Optimal Usage</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Cosine Similarity</strong></td><td>$\\frac{u \\cdot v}{\\|u\\| \\|v\\|}$</td><td>Length-invariant semantic comparison</td></tr>
            <tr><td><strong>Dot Product</strong></td><td>$u \\cdot v = \\sum u_i v_i$</td><td>Fastest when vectors are pre-normalized to unit norm (\\|u\\|=1)</td></tr>
            <tr><td><strong>Euclidean (L2)</strong></td><td>$\\sqrt{\\sum (u_i - v_i)^2}$</td><td>Cluster-based spatial partitions</td></tr>
          </tbody>
        </table>

        <h3>The Unit Sphere Optimization</h3>
        <p>When vectors are $L_2$-normalized prior to indexing, Euclidean distance and Cosine similarity become monotonically equivalent:</p>
        <p>$$\\|u - v\\|^2 = \\|u\\|^2 + \\|v\\|^2 - 2(u \\cdot v) = 2 - 2\\cos(u, v)$$</p>
        <p>This allows vector search engines like FAISS and Qdrant to use pure hardware-accelerated dot product (BLAS dot) while achieving exact cosine rankings.</p>
      `,
      practiceQuestions: JSON.stringify([
        {
          question: "When embeddings are normalized to unit length (L2 norm = 1), what is the relationship between dot product and cosine similarity?",
          options: [
            "Dot product is exactly equal to cosine similarity",
            "Dot product is the square root of cosine similarity",
            "Dot product is always negative",
            "They are completely uncorrelated"
          ],
          correctIndex: 0,
          explanation: "Cosine similarity is defined as (u · v) / (||u|| * ||v||). When ||u|| = ||v|| = 1, the denominator equals 1, making dot product identical to cosine similarity."
        }
      ]),
      sortOrder: 1,
      status: 'published',
    },
  });

  // Topic 1.2: The Transformer Architecture & Self-Attention
  const topic1_2 = await prisma.courseTopic.create({
    data: {
      courseId: course.id,
      phaseId: phase1.id,
      title: 'The Transformer Architecture & Self-Attention',
      slug: 'transformer-architecture-self-attention',
      description: 'Dissecting the core engine of modern LLMs: Query, Key, and Value projections, causal masking, and residual connections.',
      sortOrder: 2,
      status: 'published',
    },
  });

  const subtopic1_2_1 = await prisma.courseSubtopic.create({
    data: {
      topicId: topic1_2.id,
      title: 'Scaled Dot-Product & Multi-Head Attention',
      slug: 'scaled-dot-product-attention',
      description: 'Step-by-step derivation of Softmax(QK^T / sqrt(d_k))V and parallel attention heads.',
      sortOrder: 1,
      status: 'published',
    },
  });

  await prisma.courseLesson.create({
    data: {
      subtopicId: subtopic1_2_1.id,
      title: 'Deriving Multi-Head Attention from Scratch',
      slug: 'deriving-multi-head-attention',
      duration: '22 mins',
      excerpt: 'Mathematical breakdown of Query, Key, Value transformations and causal auto-regressive masking in PyTorch.',
      videoUrl: 'https://www.youtube.com/watch?v=kCc8FmEb1nY',
      contentHtml: `
        <h2>The Core Equation of Modern AI</h2>
        <p>Vaswani et al. formulated the attention mechanism as mapping a query and a set of key-value pairs to an output:</p>
        <p>$$\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$$</p>

        <h3>Why the Scaling Factor $\\sqrt{d_k}$?</h3>
        <p>As the embedding dimension $d_k$ grows large, the dot products grow large in magnitude, pushing the softmax function into regions where it has extremely small gradients (vanishing gradient problem). Dividing by $\\sqrt{d_k}$ stabilizes the variance of the logits to approximately 1.0.</p>

        <h3>PyTorch Implementation</h3>
        <pre><code class="language-python">import torch
import torch.nn as nn
import math

class ScaledDotProductAttention(nn.Module):
    def __init__(self, d_k):
        super().__init__()
        self.scale = math.sqrt(d_k)
        
    def forward(self, q, k, v, mask=None):
        # q: [batch, heads, seq_q, d_k]
        # k: [batch, heads, seq_k, d_k]
        # v: [batch, heads, seq_k, d_v]
        scores = torch.matmul(q, k.transpose(-2, -1)) / self.scale
        if mask is not None:
            scores = scores.masked_fill(mask == 0, -1e9)
        weights = torch.softmax(scores, dim=-1)
        return torch.matmul(weights, v), weights
</code></pre>
      `,
      practiceQuestions: JSON.stringify([
        {
          question: "What occurs if the scaling factor sqrt(d_k) is omitted in dot-product attention with high dimensions?",
          options: [
            "Logits become very large, driving the softmax into saturation and causing vanishing gradients during backpropagation",
            "The model can only process sequences of length 1",
            "The output vectors become non-invertible",
            "Memory usage increases by 400%"
          ],
          correctIndex: 0,
          explanation: "For large dimensions, dot products have large variance. Without scaling, softmax assigns probability 1.0 to a single element and zero to others, yielding near-zero gradients."
        }
      ]),
      sortOrder: 1,
      status: 'published',
    },
  });

  // Topic 1.3: Model Pretraining & Alignment (Standalone Lesson, no subtopics!)
  const topic1_3 = await prisma.courseTopic.create({
    data: {
      courseId: course.id,
      phaseId: phase1.id,
      title: 'Model Pretraining & Alignment (RLHF / DPO)',
      slug: 'pretraining-and-alignment',
      description: 'From unsupervised next-token prediction to instruction tuning, Reinforcement Learning from Human Feedback, and Direct Preference Optimization.',
      sortOrder: 3,
      status: 'published',
    },
  });

  await prisma.courseLesson.create({
    data: {
      topicId: topic1_3.id,
      title: 'The Alignment Pipeline: SFT, Reward Models & Direct Preference Optimization',
      slug: 'alignment-pipeline-sft-dpo',
      duration: '20 mins',
      excerpt: 'How foundational base models are guided into safe, helpful, and instruction-following assistants.',
      videoUrl: 'https://www.youtube.com/watch?v=bZQun8Y4L2A',
      contentHtml: `
        <h2>The Three Stages of Model Construction</h2>
        <p>A modern production LLM undergoes three distinct developmental phases:</p>
        <ol>
          <li><strong>Pretraining:</strong> Ingesting trillions of tokens to learn grammar, facts, reasoning, and code via cross-entropy next-token prediction.</li>
          <li><strong>Supervised Fine-Tuning (SFT):</strong> Training the base model on curated dialog pairs so it responds in conversational format rather than simply auto-completing raw web text.</li>
          <li><strong>Preference Alignment (RLHF &amp; DPO):</strong> Steering responses toward helpfulness, conciseness, and truthfulness while penalizing toxicity and hallucinated safety failures.</li>
        </ol>

        <h3>Direct Preference Optimization (DPO) vs PPO</h3>
        <p>While traditional RLHF trained a separate reward model and used Proximal Policy Optimization (PPO) with an active actor-critic loop, Rafailov et al. (2023) demonstrated that the reward objective can be solved in closed form directly over preference pairs $(y_w, y_l)$:</p>
        <p>$$\\mathcal{L}_{\\text{DPO}}(\\pi_\\theta; \\pi_{\\text{ref}}) = -\\mathbb{E}\\left[ \\log \\sigma \\left( \\beta \\log \\frac{\\pi_\\theta(y_w|x)}{\\pi_{\\text{ref}}(y_w|x)} - \\beta \\log \\frac{\\pi_\\theta(y_l|x)}{\\pi_{\\text{ref}}(y_l|x)} \\right) \\right]$$</p>
        <p>DPO eliminates the instability of training a secondary reward model and running online reinforcement learning.</p>
      `,
      practiceQuestions: JSON.stringify([
        {
          question: "What is the primary architectural advantage of Direct Preference Optimization (DPO) over classic RLHF with PPO?",
          options: [
            "DPO trains directly on chosen/rejected preference pairs without needing a separate reward model or complex online RL training loops",
            "DPO reduces model parameters by 50%",
            "DPO allows LLMs to run entirely in browser JavaScript",
            "DPO guarantees 100% zero hallucinations"
          ],
          correctIndex: 0,
          explanation: "DPO mathematically re-parameterizes the reward function in terms of the language model policy itself, bypassing the need for a separate reward model and PPO reinforcement learning."
        }
      ]),
      sortOrder: 1,
      status: 'published',
    },
  });

  console.log('Phase 1 created with topics, subtopics, and lessons.');

  // =========================================================================
  // PHASE 2: Retrieval-Augmented Generation (RAG) & Vector Systems
  // =========================================================================
  const phase2 = await prisma.coursePhase.create({
    data: {
      courseId: course.id,
      title: 'Phase 2 — Retrieval-Augmented Generation (RAG) & Vector Systems',
      slug: 'phase-2-rag-and-vector-databases',
      description: 'Connect large language models to proprietary knowledge bases using dense retrieval, chunking strategies, and hybrid search.',
      sortOrder: 2,
      status: 'published',
    },
  });

  // Topic 2.1: Chunking & Ingestion
  const topic2_1 = await prisma.courseTopic.create({
    data: {
      courseId: course.id,
      phaseId: phase2.id,
      title: 'Document Chunking & Ingestion Pipelines',
      slug: 'chunking-and-ingestion-pipelines',
      description: 'Preserving contextual coherence across paragraphs, tables, and code blocks using embedding distance boundaries.',
      sortOrder: 1,
      status: 'published',
    },
  });

  const subtopic2_1_1 = await prisma.courseSubtopic.create({
    data: {
      topicId: topic2_1.id,
      title: 'Adaptive Semantic Chunking & Dynamic Windowing',
      slug: 'adaptive-semantic-chunking',
      description: 'Splitting documents on semantic boundary shifts rather than arbitrary character lengths.',
      sortOrder: 1,
      status: 'published',
    },
  });

  await prisma.courseLesson.create({
    data: {
      subtopicId: subtopic2_1_1.id,
      title: 'Architecting High-Precision Ingestion Pipelines',
      slug: 'high-precision-ingestion-pipelines',
      duration: '16 mins',
      excerpt: 'Overcoming context fragmentation with sliding window overlaps and embedding distance transitions.',
      videoUrl: 'https://www.youtube.com/watch?v=tcqEUSNCn8I',
      contentHtml: `
        <h2>The Garbage-In, Garbage-Out Reality of RAG</h2>
        <p>In production RAG systems, over 80% of retrieval failures stem not from model hallucination, but from poor chunking during document ingestion. When text is split blindly at fixed character offsets (e.g. 500 characters), tables are severed, code examples lose function signatures, and antecedent pronouns lose their referents.</p>
        
        <h3>Semantic Boundary Detection</h3>
        <p>Rather than fixed lengths, semantic chunking calculates the cosine distance between consecutive sentence embeddings $d(s_i, s_{i+1})$. When the distance spikes above a moving average percentile threshold, a chunk boundary is placed.</p>
      `,
      practiceQuestions: JSON.stringify([
        {
          question: "Why is semantic chunking preferred over fixed-character chunking in technical documentation?",
          options: [
            "It preserves atomic concepts and code blocks together rather than severing thoughts mid-sentence",
            "It eliminates the need for vector databases",
            "It guarantees that all chunks have identical byte sizes",
            "It reduces the cost of LLM inference by 90%"
          ],
          correctIndex: 0,
          explanation: "Semantic chunking respects conceptual boundaries, preventing key context from being split arbitrarily across distinct retrieval units."
        }
      ]),
      sortOrder: 1,
      status: 'published',
    },
  });

  // Topic 2.2: Vector Indexes & ANN (Standalone Lesson)
  const topic2_2 = await prisma.courseTopic.create({
    data: {
      courseId: course.id,
      phaseId: phase2.id,
      title: 'Vector Indexes & Approximate Nearest Neighbors (ANN)',
      slug: 'vector-indexes-and-ann',
      description: 'HNSW (Hierarchical Navigable Small World), IVF-PQ (Inverted File Product Quantization), and vector database scalability.',
      sortOrder: 2,
      status: 'published',
    },
  });

  await prisma.courseLesson.create({
    data: {
      topicId: topic2_2.id,
      title: 'HNSW & IVF-PQ: Inside High-Scale Vector Search Engines',
      slug: 'hnsw-and-ivf-pq-vector-search',
      duration: '25 mins',
      excerpt: 'Evaluating recall vs latency trade-offs in sub-millisecond vector similarity search.',
      contentHtml: `
        <h2>Why Flat Exact Search Fails at Scale</h2>
        <p>Exhaustive brute-force search (Flat Index) requires computing dot products against every vector in the dataset $O(N \\cdot d)$. For 10 million vectors with 1536 dimensions, each query requires computing 15.3 billion floating-point multiplications—untenable for sub-50ms web applications.</p>
        
        <h3>Hierarchical Navigable Small World (HNSW)</h3>
        <p>HNSW constructs a multi-layer graph inspired by skip lists. Top layers contain sparse, long-distance highway connections for rapid coarse positioning, while bottom layers contain dense graphs for fine-grained local neighborhood traversal.</p>
        <ul>
          <li><strong>Time Complexity:</strong> $O(\\log N)$ search time.</li>
          <li><strong>Recall Rate:</strong> Typically &gt;98% recall@10 with appropriate $M$ and $\\text{efConstruction}$ parameters.</li>
        </ul>
      `,
      practiceQuestions: JSON.stringify([
        {
          question: "What is the primary algorithmic inspiration behind HNSW's multi-layered structure?",
          options: [
            "Skip lists, where higher layers provide sparse long-range leaps and lower layers provide fine local search",
            "Binary search trees for 1D sorted numbers",
            "Hash tables with perfect collision elimination",
            "Markov Decision Processes"
          ],
          correctIndex: 0,
          explanation: "HNSW mirrors skip lists by creating hierarchical graph layers with exponentially decreasing link distances."
        }
      ]),
      sortOrder: 1,
      status: 'published',
    },
  });

  // Topic 2.3: Hybrid Search & Reranking (Standalone Lesson)
  const topic2_3 = await prisma.courseTopic.create({
    data: {
      courseId: course.id,
      phaseId: phase2.id,
      title: 'Hybrid Search & Cross-Encoder Reranking',
      slug: 'hybrid-search-and-reranking',
      description: 'Fusing BM25 keyword search with dense embeddings via Reciprocal Rank Fusion (RRF) and secondary cross-encoder scoring.',
      sortOrder: 3,
      status: 'published',
    },
  });

  await prisma.courseLesson.create({
    data: {
      topicId: topic2_3.id,
      title: 'Building Two-Stage Retrieval: BM25 + Embeddings + Cross-Encoders',
      slug: 'two-stage-retrieval-hybrid-rerank',
      duration: '18 mins',
      excerpt: 'Combining exact keyword matching with deep semantic understanding and precision cross-encoder rerankers.',
      contentHtml: `
        <h2>The Semantic-Keyword Dilemma</h2>
        <p>Dense embeddings are exceptional at capturing fuzzy conceptual meaning (e.g. matching "automobile issues" with "car engine trouble"), but notoriously weak at matching exact alphanumeric identifiers, part numbers, and novel technical terms like <code>CVE-2024-3094</code>.</p>
        
        <h3>Reciprocal Rank Fusion (RRF)</h3>
        <p>RRF combines the ranked results from sparse (BM25) and dense (vector) searches without requiring calibration of their raw score scales:</p>
        <p>$$RRF(d) = \\sum_{m \\in M} \\frac{1}{k + r_m(d)}$$</p>
        <p>Where $r_m(d)$ is the document's rank in retriever $m$, and $k$ is a constant smoothing parameter (typically 60).</p>
      `,
      practiceQuestions: JSON.stringify([
        {
          question: "Why is Reciprocal Rank Fusion (RRF) superior to directly adding raw BM25 scores and cosine similarity scores?",
          options: [
            "BM25 scores are unbounded positive numbers while cosine similarities are between -1 and 1; adding them directly leads to scale skew",
            "RRF makes vector search run on GPU cores",
            "RRF eliminates the need for cross-encoders",
            "BM25 scores cannot be stored in database memory"
          ],
          correctIndex: 0,
          explanation: "Because sparse and dense retrievers operate on completely different numerical scales, rank-based fusion provides a robust, calibration-free combination."
        }
      ]),
      sortOrder: 1,
      status: 'published',
    },
  });

  console.log('Phase 2 created with topics and lessons.');

  // =========================================================================
  // PHASE 3: Autonomous Agents, Tool Use & Multi-Agent Swarms
  // =========================================================================
  const phase3 = await prisma.coursePhase.create({
    data: {
      courseId: course.id,
      title: 'Phase 3 — Autonomous Agents, Tool Use & Multi-Agent Swarms',
      slug: 'phase-3-autonomous-agents-and-tools',
      description: 'Architect autonomous agents capable of reasoning, calling tools, inspecting code, and collaborating to solve complex engineering objectives.',
      sortOrder: 3,
      status: 'published',
    },
  });

  // Topic 3.1: Function Calling & Structured Outputs
  const topic3_1 = await prisma.courseTopic.create({
    data: {
      courseId: course.id,
      phaseId: phase3.id,
      title: 'Function Calling & Structured Outputs',
      slug: 'function-calling-structured-outputs',
      description: 'Defining unambiguous tool signatures and constrained decoding for reliable execution.',
      sortOrder: 1,
      status: 'published',
    },
  });

  const subtopic3_1_1 = await prisma.courseSubtopic.create({
    data: {
      topicId: topic3_1.id,
      title: 'JSON Schema Tool Contracts & Parsing Guarantees',
      slug: 'json-schema-tool-contracts',
      description: 'Strict schema adherence, grammar-guided generation, and validation pipelines.',
      sortOrder: 1,
      status: 'published',
    },
  });

  await prisma.courseLesson.create({
    data: {
      subtopicId: subtopic3_1_1.id,
      title: 'Robust Function Calling & Constrained Generation in Practice',
      slug: 'robust-function-calling-constrained-generation',
      duration: '15 mins',
      excerpt: 'Guaranteeing valid JSON outputs and seamless integration into API orchestration layers.',
      contentHtml: `
        <h2>From Text Generation to Deterministic Execution</h2>
        <p>The transition from a conversational model to an autonomous agent occurs when the model is granted agency through <strong>tool calling</strong>. By defining structured function interfaces in JSON Schema, the model can emit tool invocation intents with strongly typed arguments.</p>
        
        <h3>Tool Definition Schema Example</h3>
        <pre><code class="language-json">{
  "type": "function",
  "function": {
    "name": "query_database",
    "description": "Execute a read-only SQL query against the customer analytics cluster",
    "parameters": {
      "type": "object",
      "properties": {
        "sql": {
          "type": "string",
          "description": "Valid PostgreSQL query statement"
        },
        "timeout_seconds": {
          "type": "integer",
          "default": 30
        }
      },
      "required": ["sql"]
    }
  }
}
</code></pre>
      `,
      practiceQuestions: JSON.stringify([
        {
          question: "How do modern LLM inference engines guarantee that structured outputs adhere 100% strictly to a JSON schema?",
          options: [
            "Through grammar-based constrained decoding (masking invalid token logits during sampling so only valid characters can be chosen)",
            "By repeatedly generating responses in a while loop until one passes JSON.parse()",
            "By training separate models for each JSON field",
            "By translating text into binary machine code"
          ],
          correctIndex: 0,
          explanation: "Constrained decoding modifies the logit mask at each generation step according to a context-free grammar derived from the JSON Schema, ensuring syntactic validity."
        }
      ]),
      sortOrder: 1,
      status: 'published',
    },
  });

  // Topic 3.2: ReAct Reasoning Loops (Standalone Lesson)
  const topic3_2 = await prisma.courseTopic.create({
    data: {
      courseId: course.id,
      phaseId: phase3.id,
      title: 'ReAct Reasoning Loops & Plan-and-Solve',
      slug: 'react-reasoning-loops',
      description: 'Synergizing reasoning and acting: thought, action, observation cycles for multi-step problem solving.',
      sortOrder: 2,
      status: 'published',
    },
  });

  await prisma.courseLesson.create({
    data: {
      topicId: topic3_2.id,
      title: 'Implementing the ReAct Pattern: Thought, Action, Observation',
      slug: 'implementing-react-reasoning-pattern',
      duration: '20 mins',
      excerpt: 'Building robust stateful execution loops that observe environment outcomes before advancing.',
      contentHtml: `
        <h2>The ReAct Paradigm (Yao et al., 2022)</h2>
        <p>Pure reasoning models (Chain-of-Thought) suffer from hallucination and lack of real-time grounding. Pure action models lack foresight and planning. ReAct interleaves both into a cyclic execution protocol:</p>
        <p>$$\\text{Thought} \\longrightarrow \\text{Action} \\longrightarrow \\text{Observation} \\longrightarrow \\text{Thought} \\dots$$</p>

        <h3>Core Agent Loop in Python</h3>
        <pre><code class="language-python">class ReActAgent:
    def __init__(self, model, tools, max_steps=10):
        self.model = model
        self.tools = {t.name: t for t in tools}
        self.max_steps = max_steps

    def run(self, user_prompt):
        messages = [{"role": "system", "content": "You are a ReAct agent."},
                    {"role": "user", "content": user_prompt}]
        
        for step in range(self.max_steps):
            response = self.model.generate(messages)
            if not response.tool_calls:
                return response.content # Goal achieved
            
            for call in response.tool_calls:
                result = self.tools[call.name].execute(**call.arguments)
                messages.append({"role": "tool", "content": str(result), "id": call.id})
                
        raise TimeoutError("Agent exceeded max_steps budget")
</code></pre>
      `,
      practiceQuestions: JSON.stringify([
        {
          question: "What is the primary function of the 'Observation' step in a ReAct loop?",
          options: [
            "It injects the real-world tool execution output back into the conversation context so the agent can evaluate progress and plan the next step",
            "It logs analytics to Google Cloud",
            "It forces the agent to shut down immediately",
            "It clears the model's memory buffer"
          ],
          correctIndex: 0,
          explanation: "The observation feeds actual execution results (data, compiler errors, API responses) back into the prompt context for the next reasoning cycle."
        }
      ]),
      sortOrder: 1,
      status: 'published',
    },
  });

  // Topic 3.3: Multi-Agent Coordination (Standalone Lesson)
  const topic3_3 = await prisma.courseTopic.create({
    data: {
      courseId: course.id,
      phaseId: phase3.id,
      title: 'Multi-Agent Swarms & State Machine Graphs',
      slug: 'multi-agent-swarms-state-machines',
      description: 'Supervisor patterns, specialized worker subagents, message buses, and deterministic workflow routing.',
      sortOrder: 3,
      status: 'published',
    },
  });

  await prisma.courseLesson.create({
    data: {
      topicId: topic3_3.id,
      title: 'Hierarchical Multi-Agent Systems & Directed Acyclic Graphs',
      slug: 'hierarchical-multi-agent-systems-dag',
      duration: '24 mins',
      excerpt: 'Orchestrating specialized subagents with distinct system prompts and tools under a supervisor conductor.',
      contentHtml: `
        <h2>From Monolithic Prompts to Specialized Agent Swarms</h2>
        <p>When an agent is loaded with dozens of tools and conflicting system instructions, context window dilution and tool confusion degrade performance. Modern enterprise architectures divide work across specialized subagents:</p>
        <ul>
          <li><strong>Planner / Conductor:</strong> Breaks down high-level objectives into tasks and sequences assignments.</li>
          <li><strong>Researcher Agent:</strong> Equipped exclusively with web search and vector document retrieval tools.</li>
          <li><strong>Coder Agent:</strong> Equipped with file system, linting, and compiler tools.</li>
          <li><strong>Critic / Evaluator:</strong> Validates outputs against requirements before presenting final results.</li>
        </ul>
      `,
      practiceQuestions: JSON.stringify([
        {
          question: "Why is a supervisor-worker multi-agent architecture more reliable than a single monolithic agent with 50 tools?",
          options: [
            "Each worker agent maintains a focused system prompt and a compact set of tools, dramatically reducing hallucination and parameter confusion",
            "Worker agents don't require API keys",
            "It makes Python code compile into C++",
            "It reduces total internet bandwidth usage to zero"
          ],
          correctIndex: 0,
          explanation: "Narrow domain focus and isolated tool spaces reduce tool selection errors and prevent context degradation."
        }
      ]),
      sortOrder: 1,
      status: 'published',
    },
  });

  console.log('Phase 3 created with topics and lessons.');
  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
