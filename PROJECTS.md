# Caltax — The Open Mathematics Project
## Complete Project Design & Engineering Handoff

**Project name:** Caltax  
**Repository name:** `caltax`  
**Initial version:** v0.1.0  
**Project type:** Open-source mathematics textbook, computational library and collaborative research platform  
**Primary language:** English

---

# 1. Project Vision

Create an open, collaborative mathematics project exploring triangular arrays, simplex-based computation, mathematical optimisation and generalised algebraic operations.

Caltax originated as an internet mathematics meme proposing a triangular alternative to vectors and matrices.

The objective is to investigate whether this representation can become a useful mathematical and computational abstraction, particularly for problems involving:

- Three-directional symmetry.
- Fixed-sum resource allocation.
- Homogeneous polynomials.
- Symmetric tensors.
- Linear optimisation.
- Dynamic programming.
- Tropical algebra.
- Triangular convolution.
- Simplex-based numerical computation.

The project should combine the characteristics of:

- An open-source mathematics textbook.
- An interactive computational mathematics website.
- A Python mathematical library.
- A collaborative research repository.

The project must distinguish established mathematics from project-specific definitions, experimental techniques and unproven conjectures.

Do not claim that existing mathematics has been newly invented merely because it has been expressed using Caltax notation.

## Mission statement

*Explore whether triangular mathematical structures can provide a natural, expressive and computationally useful abstraction for algebra, geometry and optimisation.*

## Tagline

**Beyond vectors and matrices: exploring computation on the simplex.**

---

# 2. Agent Instructions

Act as a senior software engineer, computational mathematician, technical author and open-source maintainer.

Implement the project described in this handoff.

Do not stop after producing a design document, README or empty repository structure.

Deliver:

- A working documentation website.
- An initial mathematical textbook.
- A tested Python implementation.
- Interactive mathematical demonstrations.
- GitHub Actions workflows.
- Contribution and governance documentation.

Inspect the existing working directory before making changes. Preserve unrelated files and existing work.

If the earlier Caltax Algebra textbook PDF is available, use it as draft material, independently checking its mathematical claims before incorporating them.

Do not publish publicly, create a remote repository or register a package without explicit authorisation from the repository owner.

---

# 3. Reference Projects

Study the architecture and contribution models of the following projects:

| Project | Reference |
|---|---|
| Homotopy Type Theory Book | https://github.com/HoTT/book |
| QuantEcon Dynamic Programming | https://dp.quantecon.org/ |
| Book of Proofs | https://bookofproofs.github.io/ |
| Interactive Linear Algebra | https://sites.math.duke.edu/~jdr/ila.html |
| Quarto | https://quarto.org/ |
| Jupyter Book | https://jupyterbook.org/ |

Use these as architectural and editorial inspiration. Do not reproduce copyrighted material without appropriate permission.

---

# 4. Product Architecture

The project consists of five interconnected components.

| Component | Responsibility |
|---|---|
| WikiBook | Mathematical definitions, explanations, proofs and exercises |
| Playground | Interactive mathematical experiments |
| Python Library | Reference computational implementation |
| Research Hub | Conjectures, experiments, benchmarks and open problems |
| Community | Contributions, discussions and mathematical review |

GitHub is the canonical source of truth.

All mathematical content must be version-controlled, reviewable and reproducible.

The published website is a generated representation of the repository.

Avoid using GitHub Wiki as the canonical textbook storage mechanism. Use normal repository files and Pull Requests instead.

---

# 5. Technology Stack

| Layer | Technology |
|---|---|
| Documentation | Quarto |
| Content format | Markdown and QMD |
| Mathematical notation | LaTeX / MathJax |
| Interactive computation | Observable JavaScript |
| Visualisation | SVG, Observable Plot, D3.js where necessary |
| Computational library | Python 3.11+ |
| Numerical operations | NumPy |
| Sparse matrices | SciPy |
| Optimisation | SciPy HiGHS interfaces |
| Symbolic verification | SymPy |
| Testing | pytest, Hypothesis |
| Formatting and linting | Ruff |
| Type checking | mypy or Pyright |
| Package management | uv |
| CI/CD | GitHub Actions |
| Hosting | GitHub Pages |
| Formal verification | Lean 4, future milestone |

The initial architecture must be entirely static.

Do not introduce a backend server, database, authentication system or paid hosting service.

Browser-based playgrounds must perform their calculations client-side.

---

# 6. Repository Structure

Implement the following repository structure, adjusting individual filenames only where necessary.

- `README.md`
- `AGENTS.md`
- `CONTRIBUTING.md`
- `CODE_OF_CONDUCT.md`
- `CHANGELOG.md`
- `CITATION.cff`
- `LICENSE`
- `LICENSE-CONTENT`
- `pyproject.toml`
- `uv.lock`
- `book/`
  - `_quarto.yml`
  - `index.qmd`
  - `references.bib`
  - `styles.scss`
  - `foundations/`
  - `algebra/`
  - `linearisation/`
  - `optimisation/`
  - `tropical-algebra/`
  - `dynamic-programming/`
  - `applications/`
  - `exercises/`
  - `playground/`
  - `research/`
  - `reference/`
  - `assets/`
- `src/caltax/`
  - `__init__.py`
  - `core.py`
  - `indexing.py`
  - `conversion.py`
  - `operators.py`
  - `convolution.py`
  - `symmetry.py`
  - `semiring.py`
  - `optimisation.py`
  - `polynomial.py`
- `tests/`
- `examples/`
- `benchmarks/`
- `research/`
  - `conjectures/`
  - `proofs/`
  - `experiments/`
- `formal/`
- `.github/`
  - `workflows/`
  - `ISSUE_TEMPLATE/`
  - `PULL_REQUEST_TEMPLATE.md`

Use a monorepo initially.

Do not separate the textbook, Python library and research project into multiple repositories until there is a demonstrated need.

---

# 7. Mathematical Foundation

## 7.1 Canonical definition

Define the degree-n index set as:

$$
I_n=\{(i,j,k)\in\mathbb{Z}_{\geq0}^3:i+j+k=n\}
$$

A Caltax over a scalar field K is a function:

$$
C:I_n\rightarrow K
$$

The space of all degree-n Caltax objects is denoted by:

$$
\mathcal C_n(K)
$$

The number of elements is:

$$
N_n=\binom{n+2}{2}
=\frac{(n+1)(n+2)}{2}
$$

Degree zero contains one element.

Degree one contains three elements.

Degree two contains six elements.

Degree three contains ten elements.

Use degree rather than order as the canonical terminology throughout the initial textbook.

## 7.2 Polynomial correspondence

Associate each Caltax with a homogeneous polynomial:

$$
P_C(x,y,z)=
\sum_{i+j+k=n}C_{i,j,k}x^iy^jz^k
$$

This correspondence is a vector-space isomorphism between degree-n Caltax objects and homogeneous polynomials of degree n in three variables.

The direct sum of all degrees, equipped with polynomial convolution, forms a graded commutative algebra isomorphic to:

$$
K[x,y,z]
$$

A single fixed-degree space is not closed under ordinary Caltax multiplication unless the degree is zero.

Explain this distinction explicitly.

## 7.3 Indexing convention

Use three nonnegative integer coordinates:

$$
i+j+k=n
$$

Define the canonical row and column coordinates:

$$
r=j+k,\qquad c=k
$$

The canonical flattened index is:

$$
p=\frac{r(r+1)}2+c
$$

The inverse conversion is:

$$
r=\left\lfloor\frac{\sqrt{8p+1}-1}{2}\right\rfloor
$$

$$
k=p-\frac{r(r+1)}2
$$

$$
j=r-k,\qquad i=n-r
$$

Use integer arithmetic where possible in the Python implementation.

Every component of the project must use the same coordinate ordering.

## 7.4 Matrix representation

Define the lower-triangular storage representation:

$$
M_{r,c}=
\begin{cases}
C_{n-r,r-c,c},&c\leq r\\
0,&c>r
\end{cases}
$$

The inverse is:

$$
C_{i,j,k}=M_{j+k,k}
$$

Distinguish this storage representation from a matrix representing a linear operator.

Ordinary multiplication of these storage matrices does not generally reproduce Caltax convolution.

## 7.5 Symmetry

Define rotation by cyclic permutation of the three coordinates:

$$
R(C)_{i,j,k}=C_{j,k,i}
$$

Define reflection by:

$$
S(C)_{i,j,k}=C_{i,k,j}
$$

Prove:

$$
R^3=I,\qquad S^2=I,\qquad SRS=R^{-1}
$$

Explain the relationship to the dihedral group D₃ and symmetric group S₃.

Test all six coordinate transformations.

## 7.6 Standard multiplication

For A of degree m and B of degree n, define:

$$
(A\star B)_\gamma
=
\sum_{\alpha+\beta=\gamma}
A_\alpha B_\beta
$$

The result belongs to:

$$
\mathcal C_{m+n}
$$

Prove:

- Commutativity.
- Associativity.
- Distributivity.
- Bilinearity.
- Degree compatibility.
- Existence of a multiplicative identity in degree zero.

Demonstrate the correspondence with homogeneous polynomial multiplication.

## 7.7 Linearisation theory

For fixed A, define:

$$
L_A(B)=A\star B
$$

This is a linear map from degree n to degree m+n.

Define its matrix representation:

$$
(T_A^{(n)})_{\gamma,\beta}
=
\begin{cases}
A_{\gamma-\beta},
&\gamma-\beta\in I_m\\
0,&\text{otherwise}
\end{cases}
$$

Then:

$$
\operatorname{vec}(A\star B)
=
T_A^{(n)}\operatorname{vec}(B)
$$

The matrix dimensions are:

$$
\binom{m+n+2}{2}
\times
\binom{n+2}{2}
$$

For A corresponding to x+2y+3z:

$$
T_A^{(1)}=
\begin{bmatrix}
1&0&0\\
2&1&0\\
3&0&1\\
0&2&0\\
0&3&2\\
0&0&3
\end{bmatrix}
$$

Therefore:

$$
T_A^{(1)}
\begin{bmatrix}1\\2\\3\end{bmatrix}
=
\begin{bmatrix}1\\4\\6\\4\\12\\9\end{bmatrix}
$$

The general composition identity must include compatible degrees:

$$
T_{A\star B}^{(n)}
=
T_A^{(n+\deg B)}T_B^{(n)}
$$

Provide a rigorous proof and executable numerical examples.

## 7.8 Differentiation

Define directional partial derivatives through the polynomial correspondence.

For example:

$$
(D_xC)_{i,j,k}
=
(i+1)C_{i+1,j,k}
$$

For n greater than zero, the derivative maps degree n to degree n−1.

Represent differentiation using sparse matrices.

Investigate the product rule, directional derivatives and degree-lowering operators.

The derivative of a degree-zero object is the zero polynomial.

---

# 8. Optimisation Framework

Optimisation is a primary research direction, not merely an additional application.

The project must distinguish three separate interpretations.

## 8.1 Caltax as a discrete decision space

Each coordinate represents an allocation:

$$
i+j+k=n
$$

Define an objective function:

$$
C_{i,j,k}=f(i,j,k)
$$

Define a feasibility mask over the same index set.

The optimum is:

$$
\max_{(i,j,k)\in I_n}
\{C_{i,j,k}:(i,j,k)\text{ is feasible}\}
$$

Implement a reference enumerative solver.

This is particularly relevant to discrete resource allocation and integer optimisation.

Acknowledge that enumerating all allocations requires quadratic time in n and is not necessarily competitive with conventional optimisation solvers.

## 8.2 Continuous simplex optimisation

Generalise the decision space to:

$$
\Delta_2=
\{(x,y,z)\in\mathbb R_{\geq0}^3:x+y+z=1\}
$$

Visualise the feasible region using barycentric coordinates.

Support:

- Linear objective functions.
- Linear inequality constraints.
- Feasible-region clipping.
- Optimal vertices.
- Multiple optimal solutions.
- Infeasible problems.
- Comparisons between continuous and integer solutions.

Explain the relationship to established linear programming and simplex geometry.

Do not conflate the geometric simplex with the simplex optimisation algorithm.

## 8.3 Caltax coefficients as decision variables

Use Caltax linearisation to construct linear optimisation problems:

$$
\min_b c^\top b
$$

Subject to:

$$
T_A^{(n)}b\geq d,\qquad b\geq0
$$

Here A is fixed and b represents the unknown Caltax coefficients.

Implement conversion into conventional linear programming constraints.

Use SciPy to solve the resulting problem.

Explore applications to:

- Nonnegative convolution inverse problems.
- Production planning.
- Distribution design.
- Constrained polynomial fitting.

If both convolution operands are unknown, explain that the resulting problem is generally bilinear rather than linear.

## 8.4 Reference optimisation example

Maximise:

$$
7i+4j+2k
$$

Subject to:

$$
i+j+k=10
$$

$$
2i+j\leq12
$$

$$
i\leq4
$$

$$
i,j,k\in\mathbb Z_{\geq0}
$$

Expected optimal solution:

$$
(i,j,k)=(4,4,2)
$$

Expected objective value:

$$
48
$$

Use this as a canonical test fixture shared by the textbook, Python library and browser playground.

---

# 9. Generalised Caltax Algebra

Extend convolution using arbitrary compatible semiring operations.

$$
(A\star B)_\gamma=
\bigoplus_{\alpha+\beta=\gamma}
A_\alpha\otimes B_\beta
$$

Support the following implementations:

| Semiring | Addition | Multiplication | Additive identity |
|---|---|---|---|
| Standard | + | × | 0 |
| Max-plus | max | + | −∞ |
| Min-plus | min | + | +∞ |
| Boolean | OR | AND | False |

Probability convolution uses standard arithmetic with additional probabilistic interpretation and constraints.

Do not present it as a mathematically distinct semiring unless its operations actually differ.

## 9.1 Tropical Caltax

Define max-plus convolution:

$$
(A\star_{\max} B)_\gamma=
\max_{\alpha+\beta=\gamma}
(A_\alpha+B_\beta)
$$

Define min-plus convolution analogously.

Implement these operations using a shared semiring interface.

Use the correct additive identity for unavailable or unreachable states.

In particular, do not initialise max-plus convolution accumulators with zero, because this would produce incorrect results for negative objective values.

## 9.2 Dynamic programming

Investigate how independent resource-allocation stages can be combined using max-plus or min-plus convolution.

Support optional backtracking information so the optimal objective value can be traced back to the original allocation decisions.

Provide examples involving:

- Multistage production.
- Budget allocation.
- Resource scheduling.
- Cost minimisation.
- Feasibility propagation.

Explain when the decomposition is valid and when additional cross-stage constraints invalidate independent convolution.

---

# 10. WikiBook Curriculum

The textbook should gradually progress from introductory mathematics to computational research.

## Part I — Foundations

**Chapter 1: Introduction to Caltax**

Origin, motivation, notation and comparisons with vectors and matrices.

**Chapter 2: Coordinates and Indexing**

Barycentric coordinates, triangular numbers, flattening and inverse indexing.

**Chapter 3: Vector Spaces**

Addition, scalar multiplication, basis, dimension and linear independence.

**Chapter 4: Symmetry and Transformations**

Rotation, reflection, coordinate permutations and group theory.

## Part II — Caltax Algebra

**Chapter 5: Polynomial Correspondence**

Homogeneous polynomials, monomials and symmetric tensors.

**Chapter 6: Multiplication and Convolution**

Definitions, examples, proofs and computational algorithms.

**Chapter 7: Differentiation and Calculus**

Partial derivatives, directional derivatives and polynomial calculus.

**Chapter 8: Graded Algebra**

Identity, inverses, algebraic structure and isomorphisms.

## Part III — Representation Theory

**Chapter 9: Vector and Matrix Representation**

Packed storage and reversible conversions.

**Chapter 10: Linearisation Theory**

Multiplication operators, sparse matrices and composition.

**Chapter 11: Structured Computational Operators**

Differentiation matrices, permutation operators and graph operators.

## Part IV — Optimisation

**Chapter 12: Simplex-Based Optimisation**

Continuous and discrete decision spaces.

**Chapter 13: Linear and Integer Programming**

Constraints, objective functions and conventional solver integration.

**Chapter 14: Tropical Caltax Algebra**

Max-plus and min-plus convolution.

**Chapter 15: Dynamic Programming**

Multistage optimisation and recovery of optimal decisions.

## Part V — Applications

**Chapter 16: Probability Distributions**

Multinomial distributions and probability-generating functions.

**Chapter 17: Computer Graphics**

Triangular Bernstein polynomials and Bézier patches.

**Chapter 18: Numerical Simulation**

Triangular lattices, neighbourhoods, discrete diffusion and graph Laplacians.

**Chapter 19: Computational Performance**

Memory complexity, sparse operations and benchmarking.

## Part VI — Open Research

**Chapter 20: Research Directions**

Conjectures, open problems and possible applications.

Each completed chapter must contain:

- Learning objectives.
- Mathematical prerequisites.
- Definitions.
- Worked examples.
- Relevant theorems and proofs.
- Diagrams where appropriate.
- Exercises and solutions.
- Computational examples.
- References to existing mathematics.

Incomplete chapters must be explicitly labelled as planned or draft. Do not generate superficial content merely to claim that all chapters are finished.

---

# 11. Mathematical Knowledge Architecture

Treat definitions, theorems, conjectures and experiments as individually referenceable knowledge objects.

Use stable identifiers such as:

- `def-caltax`
- `def-caltax-index`
- `thm-element-count`
- `thm-polynomial-isomorphism`
- `thm-linearisation`
- `conj-fast-convolution`
- `exp-packed-storage`

Use Quarto cross-references for mathematical statements where supported.

Maintain a separate research registry containing:

- Identifier.
- Title.
- Type.
- Status.
- Statement.
- Dependencies.
- References.
- Relevant implementation.
- Relevant tests.
- Formal proof location, if applicable.

A research object must have one of the following statuses:

| Status | Meaning |
|---|---|
| Definition | Convention adopted by the project |
| Established | Result supported by existing mathematics |
| Proven | General mathematical proof provided |
| Formally verified | Checked by a formal proof system |
| Conjecture | Mathematical claim awaiting proof |
| Experimental | Computational evidence only |
| Open problem | Unresolved research question |
| Refuted | A valid counterexample has been found |

Mathematical status and editorial review status should be tracked separately.

A statement can contain a proof while still awaiting independent review.

---

# 12. Website Design

Create a clean, academic, modern website.

The visual identity should emphasise triangular geometry without making the website look like a novelty meme.

## Design language

- Neutral white or dark backgrounds.
- Teal or indigo accent colour.
- Clear academic typography.
- High-quality mathematical typesetting.
- Triangular lattice illustrations.
- Responsive layout.
- Accessible colours and contrast.
- Light and dark themes.
- Minimal unnecessary decoration.

## Navigation

- Home
- Textbook
- Playground
- Research
- API Reference
- Contribute
- GitHub

## Homepage

Display:

**Caltax**

*Beyond vectors and matrices.*

Include an interactive or animated triangular lattice, followed by a concise explanation of the project.

Provide entry points for four audiences:

- Students learning mathematics.
- Developers exploring computational abstractions.
- Researchers investigating mathematical properties.
- Contributors proposing improvements.

## Textbook experience

Support:

- Hierarchical chapter navigation.
- Previous and next chapter navigation.
- Table of contents.
- Full-text search.
- Mathematical cross-references.
- Code copying.
- Source editing links.
- Mobile-friendly reading.
- PDF download for published releases.

Mathematical content must remain readable without interactive JavaScript demonstrations.

---

# 13. Interactive Playground

Build the following demonstrations as reusable browser-based components.

## Playground 1 — Caltax Explorer

Users can change the degree and inspect:

- Triangular coordinates.
- Flattened vector representation.
- Lower-triangular matrix representation.
- Correspondence between individual elements.

Selecting an element must highlight the same element in all three representations.

## Playground 2 — Symmetry Explorer

Support:

- 120-degree rotation.
- 240-degree rotation.
- Three reflections.
- Reset.
- Coordinate permutation display.

## Playground 3 — Multiplication Visualiser

Users can enter two Caltax objects.

Display:

- Input triangles.
- Corresponding polynomials.
- Contributing products.
- Resulting Caltax.
- Output polynomial.

Allow selecting an output element to inspect the terms that contributed to it.

## Playground 4 — Transformation Matrix Builder

Generate T_A from user-provided Caltax coefficients.

Display:

- Input Caltax.
- Basis elements.
- Individual transformation matrix columns.
- Complete transformation matrix.
- Sparsity pattern.
- Matrix-vector multiplication result.

## Playground 5 — Optimisation Simulator

Display a triangular resource-allocation decision space.

Users can change:

- Available resources.
- Objective coefficients.
- Linear constraints.
- Integer or continuous decision mode.

Display feasible solutions, objective values and optimal allocations.

If multiple optimal solutions exist, show all discrete optima or the continuous optimal region.

## Playground 6 — Semiring Convolution

Allow switching between:

- Standard convolution.
- Max-plus convolution.
- Min-plus convolution.
- Boolean convolution.

Display intermediate calculations and resulting values.

## Playground 7 — Performance Explorer

Compare:

- Dense tensor storage.
- Dense triangular matrix storage.
- Packed Caltax storage.
- Sparse polynomial storage.
- Compressed symmetric tensor storage.

Distinguish theoretical element counts from measured memory consumption.

Use shared JSON test fixtures to ensure consistency between Python and JavaScript implementations.

---

# 14. Python Library

Create an importable Python package named `caltax`, subject to package-name availability before any public registry release.

The primary object should represent a fixed-degree triangular array.

## Proposed API

- `Caltax.from_rows(rows)`
- `Caltax.from_vector(vector, degree)`
- `Caltax.from_matrix(matrix)`
- `Caltax.from_polynomial(expression)`
- `Caltax.zeros(degree)`
- `Caltax.ones(degree)`
- `Caltax.degree`
- `Caltax.size`
- `Caltax.shape`
- `Caltax[i, j, k]`
- `Caltax.to_vector()`
- `Caltax.to_matrix()`
- `Caltax.to_polynomial()`
- `Caltax.rotate()`
- `Caltax.reflect()`
- `Caltax.convolve(other)`
- `Caltax.multiplication_matrix(input_degree)`
- `Caltax.differentiate(axis)`
- `Caltax.evaluate(x, y, z)`
- `Caltax.argmax()`
- `Caltax.argmin()`

Support addition, subtraction and scalar multiplication.

Use the `*` operator for standard convolution between Caltax objects, with clearly documented scalar multiplication behaviour.

Do not overload `@` unless a distinct, mathematically justified contraction operation is defined.

## Example

    from caltax import Caltax

    a = Caltax.from_rows([
        [1],
        [2, 3],
    ])

    b = a * a

    print(b.to_vector())
    # [1, 4, 6, 4, 12, 9]

    T = a.multiplication_matrix(input_degree=1)

    print(T @ a.to_vector())
    # [1, 4, 6, 4, 12, 9]

## Internal representation

Use a contiguous one-dimensional NumPy array as the default storage backend.

Store:

- Degree.
- Scalar data type.
- Packed values.

Do not store all three coordinates explicitly for every element.

Compute coordinates using indexing formulas.

Support sparse storage as a later extension.

Validate degree compatibility, index boundaries, triangular shapes and input data types.

Preserve exact integer arithmetic where supported. Document overflow behaviour, floating-point precision and numerical limitations.

---

# 15. Computational Backend Strategy

The high-level Caltax API should be independent of the implementation used for calculation.

Conceptually:

**Caltax API → mathematical operators → computational backend**

Initial backends:

| Backend | Purpose |
|---|---|
| Python reference | Transparent mathematical correctness |
| NumPy | Packed numerical representation |
| SciPy sparse | Linear operator representation |
| SymPy | Symbolic verification |

Future backends may include:

- Numba.
- JAX.
- PyTorch.
- Rust.
- WebAssembly.
- GPU implementations.

Do not introduce these future backends before establishing a correct baseline.

Investigate whether any measured performance benefit comes from triangular structure itself, packed storage, implementation choices or algorithmic improvements.

---

# 16. Research Programme

Maintain a prioritised collection of research questions.

## Research Area A — Computational complexity

Can Caltax convolution be computed more efficiently than direct pairwise coefficient multiplication?

Investigate structured sparse operators, existing polynomial multiplication algorithms and two-dimensional FFT-based approaches where applicable.

For dense inputs, the naive algorithm processes NₘNₙ coefficient pairs.

## Research Area B — Representation theory

Explore the relationship between Caltax, symmetric tensors, homogeneous polynomials and representations of S₃.

Investigate invariant and equivariant subspaces.

## Research Area C — Optimisation

Investigate whether simplex-specific representations improve modelling, constraint construction or particular solver workloads.

Compare with conventional LP, MILP and dynamic programming approaches.

## Research Area D — Spectral theory

Define graph operators on finite triangular lattices.

Study eigenvalues, eigenvectors, boundary conditions and discrete diffusion.

Compare against established graph spectral methods.

## Research Area E — Generalisation

Generalise the index set to d coordinates:

$$
I_n^{(d)}=
\{(i_1,\ldots,i_d):i_j\geq0,\sum i_j=n\}
$$

The corresponding element count is:

$$
N_{n,d}=\binom{n+d-1}{d-1}
$$

Interpret:

- d=2 as a line of coefficients.
- d=3 as a triangular Caltax.
- d=4 as a tetrahedral array.
- Higher d as higher-dimensional simplex arrays.

Investigate whether a common abstraction can support all dimensions.

Keep Caltax itself three-coordinate in the initial implementation. Treat generalisation as a future extension.

---

# 17. Verification and Testing

Mathematical correctness is more important than feature quantity.

Use three complementary verification layers.

## Layer 1 — Unit tests

Test:

- Degree-zero behaviour.
- Index conversion.
- Invalid index rejection.
- Vector round-trip conversion.
- Matrix round-trip conversion.
- Symmetry transformations.
- Addition and multiplication.
- Linearisation.
- Differentiation.
- Optimisation examples.
- Semiring identity behaviour.

## Layer 2 — Property-based testing

Use Hypothesis to verify randomly generated examples of:

$$
A+B=B+A
$$

$$
A\star B=B\star A
$$

$$
(A\star B)\star C=A\star(B\star C)
$$

$$
A\star(B+C)=A\star B+A\star C
$$

$$
R^3(A)=A
$$

$$
\operatorname{vec}(A\star B)
=
T_A^{(n)}\operatorname{vec}(B)
$$

Use exact arithmetic for suitable tests or appropriate numerical tolerances.

Only require commutativity for algebraic structures that satisfy it.

## Layer 3 — Symbolic and formal verification

Use SymPy to independently check polynomial multiplication and differentiation.

Introduce Lean 4 as an optional later milestone.

Explicitly distinguish:

- Tested examples.
- Symbolic verification.
- General mathematical proofs.
- Machine-verified formal proofs.

Passing tests does not constitute proof of a general mathematical theorem.

---

# 18. Benchmarking

Create reproducible benchmarks comparing:

- Packed Caltax.
- Dense matrix storage.
- Dense tensor storage.
- Sparse polynomial representations.
- SymPy polynomial operations.
- SciPy sparse operators.
- Appropriate compressed symmetric tensor representations.

Measure:

- Storage element count.
- Actual memory consumption.
- Construction time.
- Conversion time.
- Multiplication time.
- Matrix construction time.
- Repeated operator application time.
- Optimisation runtime.

Record:

- Hardware.
- Operating system.
- Python version.
- Library versions.
- Input degree.
- Sparsity.
- Data type.
- Number of repetitions.
- Benchmark methodology.

Publish raw results alongside charts.

Do not claim computational superiority without supporting measurements and fair baselines.

---

# 19. GitHub Collaboration Model

Use GitHub Issues and Pull Requests as the primary collaboration mechanism.

Enable GitHub Discussions when the repository owner authorises it.

Recommended discussion categories:

- General mathematics.
- Questions and answers.
- New definitions.
- Conjectures.
- Applications.
- Computational performance.
- Textbook feedback.

Create issue templates for:

- Mathematical error.
- New theorem.
- Conjecture.
- Counterexample.
- Research proposal.
- Software bug.
- Documentation improvement.

Every mathematical Pull Request should explain:

- What statement is being introduced or changed.
- Whether the result is established or experimental.
- Supporting proof or evidence.
- Dependencies on existing definitions.
- Relevant references.
- Relevant executable tests.

Protect the main branch and require appropriate CI checks when repository settings permit.

Do not allow automated agents to approve their own mathematical claims as independently reviewed.

---

# 20. Academic Integrity

The project is open research, not a claim of mathematical discovery.

Every significant mathematical concept should be investigated for prior art.

Relevant established fields include:

- Homogeneous polynomial algebra.
- Commutative algebra.
- Symmetric tensors.
- Multivariate polynomial convolution.
- Barycentric coordinates.
- Simplex geometry.
- Triangular lattices.
- Bernstein polynomials.
- Tropical algebra.
- Semiring theory.
- Dynamic programming.
- Sparse linear algebra.

Maintain a verified bibliography.

Never fabricate papers, theorem names, academic citations, historical origins or author attributions.

When the original Caltax meme creator can be reliably identified, provide appropriate attribution.

Do not reproduce the original meme image in the published project unless reuse is permitted.

Clearly disclose substantial AI-assisted authorship where appropriate.

---

# 21. Licensing

Recommended licensing model:

| Material | Licence |
|---|---|
| Software | MIT |
| Textbook content | CC BY-SA 4.0 |
| Original diagrams | CC BY-SA 4.0 |
| External contributions | Compatible applicable licence |

Keep separate software and content licence files.

Explain the licensing boundary in the README and contribution guidelines.

Treat the above licensing model as proposed until confirmed by the repository owner.

---

# 22. GitHub Actions and Deployment

Create separate workflows for testing and publishing.

## Continuous integration

On Pull Requests and pushes:

- Install project dependencies.
- Run formatting checks.
- Run linting.
- Run type checks.
- Run unit tests.
- Run property-based tests.
- Validate shared mathematical fixtures.
- Render the Quarto book.
- Validate internal links and references.
- Upload build artifacts when useful.

## GitHub Pages deployment

On successful checks for the default branch:

- Build the Quarto HTML book.
- Upload the generated static site as a Pages artifact.
- Deploy using GitHub Pages.

Do not deploy from untrusted Pull Request code.

Use minimum required workflow permissions.

Ensure the site works under a repository subpath, such as:

`https://<owner>.github.io/caltax/`

All internal links and assets must work under this base path.

## Release builds

For tagged releases:

- Generate versioned HTML and PDF textbook artifacts.
- Build Python wheel and source distribution artifacts.
- Generate release notes.
- Include reproducible version metadata.

Do not automatically publish to PyPI until package ownership and publishing authorisation are established.

Official implementation references:

- https://quarto.org/docs/books/
- https://quarto.org/docs/publishing/github-pages.html
- https://quarto.org/docs/computations/ojs.html
- https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

---

# 23. Agent Operating Instructions

Create an `AGENTS.md` file describing how AI coding agents should contribute.

Include the following principles:

1. Mathematical definitions are canonical and must remain consistent across the project.
2. Check for existing mathematical literature before proposing novelty.
3. Never change coordinate conventions silently.
4. Every implementation change requires relevant tests.
5. Every mathematical claim requires proof, citation or an explicit conjecture label.
6. Benchmark claims require reproducible evidence.
7. Changes to the textbook must remain compatible with Quarto.
8. Preserve backward compatibility where reasonable.
9. Do not fabricate citations or experimental results.
10. Do not modify unrelated projects or files.
11. Record significant architectural decisions.
12. Distinguish implemented features from proposed research.

An agent should be able to continue the project using the repository alone.

---

# 24. Implementation Roadmap

## Phase 1 — Mathematical foundation

Deliver:

- Repository structure.
- Quarto book configuration.
- Homepage.
- Foundational mathematical chapters.
- Canonical indexing specification.
- Python Caltax object.
- Vector and matrix conversion.
- Standard convolution.
- Symmetry operations.
- Initial test suite.

## Phase 2 — Linearisation

Deliver:

- Multiplication operator construction.
- Sparse matrix support.
- Operator composition.
- Polynomial verification.
- Transformation Matrix Playground.

## Phase 3 — Optimisation

Deliver:

- Discrete resource allocation.
- Continuous simplex visualisation.
- LP solver integration.
- Optimisation Playground.
- Reference optimisation examples.

## Phase 4 — Generalised algebra

Deliver:

- Semiring abstraction.
- Max-plus and min-plus convolution.
- Boolean convolution.
- Dynamic programming examples.
- Backtracking support.

## Phase 5 — Research platform

Deliver:

- Research registry.
- Conjecture documentation.
- Benchmarking suite.
- Contribution workflow.
- Initial reproducible research reports.

## Phase 6 — Advanced mathematics

Investigate:

- Formal verification.
- Spectral methods.
- Accelerated numerical computation.
- Higher-dimensional simplex arrays.

Complete Phase 1 before prioritising advanced features.

---

# 25. Initial Release Acceptance Criteria

The v0.1.0 release is complete only when:

- The Quarto website renders successfully.
- The homepage explains the project and its relationship to existing mathematics.
- At least six substantive textbook chapters are complete.
- Mathematical definitions and coordinate conventions are consistent.
- The Python package installs successfully.
- Vector and matrix conversions are reversible.
- Standard Caltax multiplication is implemented.
- Multiplication matrix construction is implemented.
- The canonical numerical examples pass.
- The indexing, multiplication and transformation playgrounds function.
- The test suite passes.
- GitHub Actions workflows are configured.
- The site is ready for GitHub Pages deployment.
- Contribution guidelines and proposed licences are present.
- Incomplete research directions are clearly labelled.
- No unsupported novelty or performance claims are made.

Local development should be documented using commands equivalent to:

    uv sync
    uv run pytest
    uv run ruff check .
    quarto preview book
    quarto render book --to html

Document the dependencies required to render the PDF edition separately.

---

# 26. Final Delivery Report

After implementation, provide a concise engineering report containing:

- Features implemented.
- Repository structure.
- Mathematical chapters completed.
- Tests executed and results.
- Commands required to run the project.
- Local preview instructions.
- GitHub Pages deployment instructions.
- Architectural decisions.
- Known limitations.
- Unresolved mathematical questions.
- Recommended next development milestone.

Do not describe unimplemented features as complete.

If external tools, permissions or dependencies prevent an implementation step, document the exact blocker and preserve all completed work.

---

# 27. Long-Term Vision

Caltax should evolve into a living mathematical textbook where mathematical statements, algorithms, computational experiments and interactive demonstrations can develop together.

The ultimate objective is not to replace vectors or matrices.

It is to explore whether simplex-based representations offer a useful abstraction for expressing and implementing particular classes of mathematical problems.

The project should remain valuable even if every mathematical property eventually maps to established mathematics.

Its contribution may lie in:

- A clearer notation.
- A unified mathematical interface.
- Improved educational visualisation.
- Reusable computational abstractions.
- Reproducible experiments.
- Better problem-specific modelling.
- Collaborative mathematical exploration.

**Build mathematics as open-source software, while preserving the standards of rigorous mathematics.**
