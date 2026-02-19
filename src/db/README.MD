🏥 SaaS Clínica – Sistema de Gestão de Clínicas

Sistema SaaS multi-tenant para gerenciamento de clínicas médicas, permitindo controle de médicos, pacientes, agendamentos e acesso de usuários.

O projeto utiliza Node.js + Drizzle ORM + PostgreSQL, com foco em organização relacional, escalabilidade e clareza arquitetural.

📌 Visão Geral da Arquitetura

O sistema foi modelado como multi-tenant, onde:

Cada clínica é uma unidade isolada de dados.

Médicos, pacientes e agendamentos pertencem a uma clínica.

Usuários podem ter acesso a múltiplas clínicas.

Agendamentos conectam médicos e pacientes dentro do contexto de uma clínica.

Banco utilizado: PostgreSQL
ORM utilizado: Drizzle ORM

🧠 Modelagem Conceitual
Entidades Principais
1️⃣ Users

Tabela base para controle de acesso.

id (UUID - PK)

Relacionamento:

N:N com Clinics (via users_to_clinics)

2️⃣ Clinics

Representa a unidade organizacional do sistema.

id (UUID - PK)

name

createdAt

updatedAt

Relacionamentos:

1:N Doctors

1:N Patients

1:N Appointments

N:N Users

3️⃣ Doctors

Cada médico pertence a uma clínica.

id (UUID - PK)

clinicId (FK → clinics.id)

name

specialty

avatarImageUrl

availableFromWeekDay

availableToWeekDay

availableFromTime

availableToTime

appointmentPriceInCents

createdAt

updatedAt

Relacionamentos:

N:1 Clinic

1:N Appointments

4️⃣ Patients

Cada paciente pertence a uma clínica.

id (UUID - PK)

clinicId (FK → clinics.id)

name

dateOfBirth

email

phoneNumber

sex (enum: male | female)

createdAt

updatedAt

Observação:
A idade do paciente não é armazenada, sendo calculada dinamicamente a partir da data de nascimento, evitando inconsistência temporal.

Relacionamentos:

N:1 Clinic

1:N Appointments

5️⃣ Appointments

Entidade transacional central do sistema.

id (UUID - PK)

date

clinicId (FK → clinics.id)

patientId (FK → patients.id)

doctorId (FK → doctors.id)

createdAt

updatedAt

Relacionamentos:

N:1 Clinic

N:1 Patient

N:1 Doctor

6️⃣ UsersToClinics

Tabela de junção para controle de acesso multi-clínica.

userId (FK → users.id)

clinicId (FK → clinics.id)

createdAt

updatedAt

Relacionamento:

N:N entre Users e Clinics

🔄 Estrutura Relacional (Resumo Visual)
Users ────< UsersToClinics >──── Clinics
                                      │
                 ┌────────────────────┼────────────────────┐
                 │                    │                    │
              Doctors              Patients           Appointments
                                                         ▲       ▲
                                                         │       │
                                                      Doctor   Patient

🧩 Decisões Arquiteturais
✔ Multi-Tenant por Clínica

Cada clínica é isolada por clinicId, garantindo organização e escalabilidade.

✔ Integridade Referencial

Uso de onDelete: "cascade" para manter consistência automática ao remover registros relacionados.

✔ Dados Deriváveis Não São Armazenados

Idade do paciente não é persistida. É calculada dinamicamente com base em dateOfBirth.

✔ Valores Monetários em Centavos

appointmentPriceInCents evita problemas de precisão com números decimais.

🚀 Próximas Evoluções

Possíveis melhorias futuras:

Campo status para agendamentos (scheduled, canceled, completed)

Controle de conflito de horários

Sistema de roles (admin, recepcionista, médico)

Soft delete

Histórico clínico

Autenticação e autorização robusta

🎯 Objetivo do Projeto

Criar uma base sólida e escalável para um SaaS clínico moderno, com modelagem relacional consistente e preparada para crescimento.

O foco não é apenas CRUD, mas organização estrutural correta desde o início — evitando retrabalho e dívidas técnicas futuras.