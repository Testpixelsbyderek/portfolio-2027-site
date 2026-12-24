window.RACI_STAGES = [
  {
    "title": "1. Project kickoff",
    "rows": [
      {
        "role": "Product Manager",
        "sentence": "Establishes business objectives, project ownership, scope, and expected outcomes.",
        "badges": [
          "Accountable"
        ]
      },
      {
        "role": "Product Designer",
        "sentence": "Establishes the experience-design approach, identifies UX needs, and defines the design process.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "UX Researcher",
        "sentence": "Identifies research needs, existing evidence, and knowledge gaps.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Identifies content needs, communication challenges, and terminology considerations.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Engineering Lead",
        "sentence": "Identifies technical stakeholders, architectural considerations, and feasibility constraints.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Compliance / Legal",
        "sentence": "Identifies regulatory considerations, approval requirements, and known restrictions.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Data / Analytics",
        "sentence": "Identifies available data, measurement opportunities, and success metrics.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Executive Sponsor",
        "sentence": "Understands the initiative's purpose, strategic alignment, and expected outcomes.",
        "badges": [
          "Informed"
        ]
      }
    ]
  },
  {
    "title": "2. Discovery and research planning",
    "rows": [
      {
        "role": "Product Manager",
        "sentence": "Defines the business questions and prioritizes what needs to be understood.",
        "badges": [
          "Accountable"
        ]
      },
      {
        "role": "UX Researcher",
        "sentence": "Establishes research objectives, methodology, participant needs, and research plan.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Product Designer",
        "sentence": "Identifies experience questions, existing-state gaps, and areas requiring investigation.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Identifies language, comprehension, terminology, and content-related research questions.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Engineering Lead",
        "sentence": "Identifies technical unknowns and existing-system dependencies requiring investigation.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Data / Analytics",
        "sentence": "Identifies behavioral data, analytics, and existing performance evidence.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Compliance / Legal",
        "sentence": "Identifies regulatory questions and research limitations.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "AI",
        "sentence": "Helps analyze existing documentation, identify research gaps, generate hypotheses, and organize research materials.",
        "badges": [
          "Responsible · Supporting"
        ],
        "ai": {
          "when": "Before finalizing the research plan.",
          "how": "Give an approved AI tool the brief, existing findings and constraints. Ask for an evidence-gap matrix, research questions and draft interview prompts. Have the researcher validate the plan.",
          "why": "Start with the unanswered questions rather than repeating research or mistaking assumptions for evidence."
        }
      }
    ]
  },
  {
    "title": "3. Research and discovery execution",
    "rows": [
      {
        "role": "UX Researcher",
        "sentence": "Conducts interviews, usability research, surveys, and contextual investigation.",
        "badges": [
          "Responsible",
          "Accountable"
        ]
      },
      {
        "role": "Product Designer",
        "sentence": "Audits existing experiences, evaluates usability, and documents interaction problems.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Evaluates existing content, terminology, comprehension, and communication patterns.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Product Manager",
        "sentence": "Provides business context and participates in relevant research activities.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Engineering Lead",
        "sentence": "Investigates existing technical behavior, integrations, and system constraints.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Data / Analytics",
        "sentence": "Analyzes behavioral patterns, funnels, adoption, and performance.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Compliance / Legal",
        "sentence": "Provides clarification on regulatory requirements and existing restrictions.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "AI",
        "sentence": "Synthesizes research, clusters findings, identifies patterns, and surfaces contradictions for human verification.",
        "badges": [
          "Responsible · Supporting"
        ]
      }
    ]
  },
  {
    "title": "4. Research synthesis and opportunity identification",
    "rows": [
      {
        "role": "UX Researcher",
        "sentence": "Synthesizes findings into themes, user needs, and evidence-backed insights.",
        "badges": [
          "Responsible",
          "Accountable"
        ]
      },
      {
        "role": "Product Designer",
        "sentence": "Translates findings into experience opportunities and identifies usability priorities.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Identifies content opportunities, comprehension problems, and information gaps.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Product Manager",
        "sentence": "Evaluates opportunities against business objectives and strategic priorities.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Engineering Lead",
        "sentence": "Identifies technical implications and opportunities.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Data / Analytics",
        "sentence": "Validates findings against available quantitative evidence.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "AI",
        "sentence": "Assists with synthesis, thematic analysis, insight generation, and identifying missing perspectives.",
        "badges": [
          "Responsible · Supporting"
        ],
        "ai": {
          "when": "After interviews, observation and analysis; before prioritizing opportunities.",
          "how": "Use approved, de-identified notes. Ask AI to cluster themes, cite the underlying observations, flag contradictory evidence and distinguish facts from hypotheses. Verify each theme against the source.",
          "why": "Accelerate synthesis while making evidence and uncertainty easier to trace."
        }
      }
    ]
  },
  {
    "title": "5. Problem definition and alignment",
    "rows": [
      {
        "role": "Product Manager",
        "sentence": "Owns the problem statement, business outcomes, scope, and prioritization.",
        "badges": [
          "Accountable"
        ]
      },
      {
        "role": "Product Designer",
        "sentence": "Defines user problems, experience principles, and primary journeys.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "UX Researcher",
        "sentence": "Validates that the problem definition reflects actual research.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Defines communication needs, content principles, and terminology requirements.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Engineering Lead",
        "sentence": "Confirms technical constraints and identifies dependencies.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Compliance / Legal",
        "sentence": "Confirms known regulatory and policy requirements.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Data / Analytics",
        "sentence": "Defines measurable outcomes and baseline performance.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Executive Sponsor",
        "sentence": "Understands and supports the agreed problem and strategic direction.",
        "badges": [
          "Informed"
        ]
      }
    ]
  },
  {
    "title": "6. Requirements definition and story mapping",
    "rows": [
      {
        "role": "Product Manager",
        "sentence": "Owns prioritization, business requirements, scope, and acceptance criteria.",
        "badges": [
          "Accountable"
        ]
      },
      {
        "role": "Product Designer",
        "sentence": "Defines user journeys, functional experience requirements, and interaction expectations.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Defines content requirements, messaging needs, terminology, and communication states.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "UX Researcher",
        "sentence": "Provides evidence supporting user needs and requirements.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Engineering Lead",
        "sentence": "Defines technical requirements, dependencies, and implementation considerations.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Compliance / Legal",
        "sentence": "Defines applicable regulatory and compliance requirements.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Data / Analytics",
        "sentence": "Defines tracking requirements and measurement needs.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "AI",
        "sentence": "Identifies requirement gaps, generates edge cases, and checks consistency across requirements.",
        "badges": [
          "Responsible · Supporting"
        ],
        "ai": {
          "when": "Before the team commits to requirements or story scope.",
          "how": "Feed the agreed journeys, constraints and acceptance criteria into AI. Request a coverage matrix for happy paths, empty/loading/error states, permissions and accessibility. Review missing items with PM, engineering and QA.",
          "why": "Find expensive omissions early, before design and implementation diverge."
        }
      }
    ]
  },
  {
    "title": "7. Story grooming and technical refinement",
    "rows": [
      {
        "role": "Product Manager",
        "sentence": "Owns backlog prioritization, story readiness, and business acceptance criteria.",
        "badges": [
          "Accountable"
        ]
      },
      {
        "role": "Product Designer",
        "sentence": "Clarifies intended interactions, behaviors, and design requirements.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Clarifies content behavior, conditional messaging, error states, and terminology.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Engineering Lead",
        "sentence": "Breaks down implementation, identifies dependencies, and evaluates technical feasibility.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Developers",
        "sentence": "Estimate work, identify implementation questions, and surface technical risks.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "QA / Test Engineer",
        "sentence": "Identifies testability concerns and missing acceptance scenarios.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Compliance / Legal",
        "sentence": "Clarifies requirements that affect implementation.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "AI",
        "sentence": "Helps generate acceptance criteria, identify missing scenarios, and evaluate story completeness.",
        "badges": [
          "Responsible · Supporting"
        ]
      }
    ]
  },
  {
    "title": "8. Concept development and design exploration",
    "rows": [
      {
        "role": "Product Designer",
        "sentence": "Leads experience exploration, interaction models, information architecture, and alternative concepts.",
        "badges": [
          "Responsible",
          "Accountable"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Develops content approaches, messaging, terminology, and information hierarchy.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Product Manager",
        "sentence": "Evaluates concepts against business priorities and project objectives.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "UX Researcher",
        "sentence": "Advises on research-backed design decisions and validation opportunities.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Engineering Lead",
        "sentence": "Evaluates technical approaches and implementation feasibility.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Compliance / Legal",
        "sentence": "Reviews concepts where regulatory implications emerge.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "AI",
        "sentence": "Generates alternatives, critiques concepts, explores interaction patterns, and accelerates prototyping.",
        "badges": [
          "Responsible · Supporting"
        ],
        "ai": {
          "when": "Once the problem and design constraints are agreed.",
          "how": "Ask AI to propose three distinctly different interaction or IA approaches and explain their tradeoffs. Prototype the strongest directions using approved components and review them against research.",
          "why": "Broaden exploration without committing to the first plausible solution."
        }
      }
    ]
  },
  {
    "title": "9. Design and content development",
    "rows": [
      {
        "role": "Product Designer",
        "sentence": "Develops detailed flows, wireframes, interface designs, component usage, and interaction specifications.",
        "badges": [
          "Responsible",
          "Accountable"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Writes and refines interface copy, instructions, labels, errors, confirmations, and supporting content.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Product Manager",
        "sentence": "Confirms alignment with business requirements and scope.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Engineering Lead",
        "sentence": "Reviews technical feasibility and implementation implications.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Developers",
        "sentence": "Provide feedback on component behavior, architecture, and technical constraints.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "UX Researcher",
        "sentence": "Advises on usability considerations and outstanding user questions.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Compliance / Legal",
        "sentence": "Reviews regulated language and sensitive interactions.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "AI",
        "sentence": "Accelerates design alternatives, content exploration, design critique, and state coverage.",
        "badges": [
          "Responsible · Supporting"
        ],
        "ai": {
          "when": "While developing high-fidelity flows and content.",
          "how": "Provide approved components, content guidelines and state requirements; generate alternative layouts or copy, then ask for a state-by-state critique. Validate brand, accessibility and content with the team.",
          "why": "Reduce repetitive production work and catch inconsistencies across screens."
        }
      }
    ]
  },
  {
    "title": "10. Team design review",
    "rows": [
      {
        "role": "Product Designer",
        "sentence": "Presents the experience direction, explains design decisions, and facilitates feedback.",
        "badges": [
          "Accountable"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Presents content decisions and validates communication consistency.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Product Manager",
        "sentence": "Confirms alignment with requirements and business objectives.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Engineering Lead",
        "sentence": "Identifies technical concerns and implementation risks.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Developers",
        "sentence": "Review interaction details, component behavior, and implementation considerations.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "UX Researcher",
        "sentence": "Identifies usability risks and unresolved research questions.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "QA / Test Engineer",
        "sentence": "Identifies missing states and test scenarios.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Compliance / Legal",
        "sentence": "Reviews relevant regulatory considerations.",
        "badges": [
          "Consulted"
        ]
      }
    ]
  },
  {
    "title": "11. User testing and validation",
    "rows": [
      {
        "role": "UX Researcher",
        "sentence": "Owns research methodology, recruitment, facilitation, and findings.",
        "badges": [
          "Responsible",
          "Accountable"
        ]
      },
      {
        "role": "Product Designer",
        "sentence": "Observes testing, evaluates interaction performance, and identifies design improvements.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Evaluates comprehension, terminology, messaging, and content effectiveness.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Product Manager",
        "sentence": "Evaluates findings against desired business outcomes.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Engineering Lead",
        "sentence": "Assesses implications of identified issues.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Compliance / Legal",
        "sentence": "Reviews relevant findings where regulatory or policy concerns arise.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "AI",
        "sentence": "Helps generate testing scenarios, synthesize observations, and identify recurring usability problems.",
        "badges": [
          "Responsible · Supporting"
        ],
        "ai": {
          "when": "Preparing test scenarios and again after real sessions.",
          "how": "Draft neutral tasks and probes from research objectives. After testing, summarize de-identified observations with source references and separate observed behavior from interpretation. The researcher verifies the synthesis.",
          "why": "Improve test coverage and synthesis speed without substituting AI for real participants."
        }
      }
    ]
  },
  {
    "title": "12. Design iteration and refinement",
    "rows": [
      {
        "role": "Product Designer",
        "sentence": "Owns design changes, resolves usability issues, and refines the experience.",
        "badges": [
          "Responsible",
          "Accountable"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Refines content based on testing and design changes.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Product Manager",
        "sentence": "Reprioritizes requirements and resolves scope questions.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Engineering Lead",
        "sentence": "Reassesses technical feasibility and implementation implications.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "UX Researcher",
        "sentence": "Advises whether additional validation is necessary.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Compliance / Legal",
        "sentence": "Reviews changes that introduce new regulatory implications.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "AI",
        "sentence": "Identifies inconsistencies between iterations and checks coverage against requirements.",
        "badges": [
          "Responsible · Supporting"
        ]
      }
    ]
  },
  {
    "title": "13. Executive review and approval",
    "rows": [
      {
        "role": "Product Manager",
        "sentence": "Owns the recommendation, business justification, scope, and executive alignment.",
        "badges": [
          "Accountable"
        ]
      },
      {
        "role": "Product Designer",
        "sentence": "Presents the experience strategy, proposed solution, and research-backed rationale.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Explains content strategy and important communication decisions.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Engineering Lead",
        "sentence": "Communicates technical feasibility, risks, and delivery implications.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "UX Researcher",
        "sentence": "Presents relevant research evidence and validation results.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Compliance / Legal",
        "sentence": "Confirms outstanding regulatory considerations and approval status.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Executive Sponsor",
        "sentence": "Approves strategic direction, investment, and significant scope decisions.",
        "badges": [
          "Accountable · Strategic approval"
        ]
      }
    ]
  },
  {
    "title": "14. Design handoff and implementation preparation",
    "rows": [
      {
        "role": "Product Designer",
        "sentence": "Provides final designs, interaction specifications, component references, and behavioral requirements.",
        "badges": [
          "Responsible",
          "Accountable"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Provides approved copy, content specifications, terminology, and state coverage.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Engineering Lead",
        "sentence": "Owns technical implementation planning and development readiness.",
        "badges": [
          "Responsible",
          "Accountable"
        ]
      },
      {
        "role": "Developers",
        "sentence": "Review specifications, identify gaps, and prepare implementation.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Product Manager",
        "sentence": "Confirms scope and acceptance criteria.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "QA / Test Engineer",
        "sentence": "Prepares test plans and validates acceptance criteria.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Compliance / Legal",
        "sentence": "Confirms required approvals and implementation restrictions.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "AI",
        "sentence": "Compares specifications against requirements and identifies missing states or inconsistencies.",
        "badges": [
          "Responsible · Supporting"
        ],
        "ai": {
          "when": "Before handing off designs and stories to engineering.",
          "how": "Compare final Figma specs, approved copy and stories in an approved environment. Ask for a traceable gap list covering missing states, broken links and mismatched acceptance criteria. Resolve gaps with the owners.",
          "why": "Reduce ambiguity, avoid handoff rework and give engineering a clearer definition of done."
        }
      }
    ]
  },
  {
    "title": "15. Development and implementation",
    "rows": [
      {
        "role": "Engineering Lead",
        "sentence": "Owns technical delivery, architecture, and implementation quality.",
        "badges": [
          "Accountable"
        ]
      },
      {
        "role": "Developers",
        "sentence": "Build the experience and implement approved functionality.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Product Designer",
        "sentence": "Answers design questions and reviews implementation fidelity.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Answers content questions and validates implemented language.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Product Manager",
        "sentence": "Resolves scope questions and prioritization decisions.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "QA / Test Engineer",
        "sentence": "Executes functional testing and identifies defects.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Compliance / Legal",
        "sentence": "Reviews implementation where required.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "AI",
        "sentence": "Assists with code analysis, test generation, documentation, and implementation checks.",
        "badges": [
          "Responsible · Supporting"
        ],
        "ai": {
          "when": "During implementation, after the team has agreed on the technical approach.",
          "how": "Use an approved coding assistant with the relevant component contracts and acceptance criteria to draft implementation or tests. Review the diff, run the test suite and check accessibility and security before merging.",
          "why": "Accelerate repetitive development and improve testability without bypassing technical review."
        }
      }
    ]
  },
  {
    "title": "16. QA and cross-functional validation",
    "rows": [
      {
        "role": "QA / Test Engineer",
        "sentence": "Owns test execution, defect tracking, regression testing, and quality reporting.",
        "badges": [
          "Responsible",
          "Accountable"
        ]
      },
      {
        "role": "Product Designer",
        "sentence": "Validates interaction behavior, visual fidelity, accessibility, and experience quality.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Validates implemented copy, messaging, terminology, and content states.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Engineering Lead",
        "sentence": "Resolves technical defects and confirms implementation quality.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Developers",
        "sentence": "Fix defects and verify corrections.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Product Manager",
        "sentence": "Confirms acceptance criteria and release readiness.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Compliance / Legal",
        "sentence": "Completes applicable compliance validation and approvals.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "AI",
        "sentence": "Generates additional test scenarios and identifies potential gaps in test coverage.",
        "badges": [
          "Responsible · Supporting"
        ],
        "ai": {
          "when": "Before release sign-off, once functional tests are defined.",
          "how": "Supply the requirements and existing test matrix. Ask for boundary cases, permission failures, keyboard/focus behavior, recovery paths and regression gaps. QA executes and verifies the resulting cases.",
          "why": "Catch uncommon but high-impact defects that routine happy-path testing can miss."
        }
      }
    ]
  },
  {
    "title": "17. Release readiness and launch",
    "rows": [
      {
        "role": "Product Manager",
        "sentence": "Owns launch readiness, business acceptance, and release coordination.",
        "badges": [
          "Accountable"
        ]
      },
      {
        "role": "Engineering Lead",
        "sentence": "Confirms technical readiness, deployment, and rollback plans.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "QA / Test Engineer",
        "sentence": "Confirms test completion and communicates outstanding defects.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Product Designer",
        "sentence": "Confirms experience quality and design acceptance.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Confirms content readiness and communication accuracy.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Compliance / Legal",
        "sentence": "Provides required release approvals.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Data / Analytics",
        "sentence": "Confirms instrumentation, dashboards, and measurement readiness.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Executive Sponsor",
        "sentence": "Receives launch status and outcome expectations.",
        "badges": [
          "Informed"
        ]
      }
    ]
  },
  {
    "title": "18. Post-launch monitoring and evaluation",
    "rows": [
      {
        "role": "Product Manager",
        "sentence": "Evaluates business outcomes, adoption, and performance against objectives.",
        "badges": [
          "Accountable"
        ]
      },
      {
        "role": "Data / Analytics",
        "sentence": "Monitors analytics, conversion, engagement, and behavioral performance.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "UX Researcher",
        "sentence": "Identifies opportunities for additional research and evaluates user feedback.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Product Designer",
        "sentence": "Evaluates real-world experience quality and identifies improvement opportunities.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Content Designer",
        "sentence": "Evaluates content effectiveness, comprehension, and communication-related feedback.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "Engineering Lead",
        "sentence": "Monitors technical performance, reliability, and defects.",
        "badges": [
          "Responsible"
        ]
      },
      {
        "role": "QA / Test Engineer",
        "sentence": "Supports regression testing and post-release quality assessment.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "Compliance / Legal",
        "sentence": "Monitors applicable ongoing compliance obligations.",
        "badges": [
          "Consulted"
        ]
      },
      {
        "role": "AI",
        "sentence": "Helps analyze feedback, identify patterns, and surface potential improvements.",
        "badges": [
          "Responsible · Supporting"
        ],
        "ai": {
          "when": "When sufficient post-launch feedback and metrics have accumulated.",
          "how": "Use approved aggregate metrics and de-identified feedback to cluster issues, compare results with baselines and suggest follow-up research. Validate signals with analytics and product owners.",
          "why": "Turn scattered feedback into evidence-backed next steps instead of reacting to isolated complaints."
        }
      }
    ]
  }
];
