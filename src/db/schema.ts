import { relations } from "drizzle-orm";
import {
  date,
  integer,
  PgColumn,
  pgEnum,
  pgTable,
  PgTableWithColumns,
  text,
  time,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";


//Tabelas

// tabale de usuários para controle de acesso, podendo ser expandida no futuro para incluir autenticação, roles, etc.
export const usersTable = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
});

// tabela de clínicas, cada clínica pode ter múltiplos médicos, pacientes e agendamentos
export const clinicsTable = pgTable("clinics", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// tabela de médicos, cada médico pertence a uma clínica e tem suas próprias especialidades, horários de atendimento e preços
export const doctorsTable = pgTable("doctors", {
  id: uuid("id").defaultRandom().primaryKey(),
  clinicId: uuid("clinic_id")
    .notNull()
    .references(() => clinicsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  avatarImageUrl: text("avatar_image_url"),
  // 1 - Monday, 2 - Tuesday, 3 - Wednesday, 4 - Thursday, 5 - Friday, 6 - Saturday, 0 - Sunday
  availableFromWeekDay: integer("available_from_week_day").notNull(), // De tal dia da semana "de segunda a sexta"
  availableToWeekDay: integer("available_to_week_day").notNull(), // Até tal dia da semana "de segunda a sexta"
  availableFromTime: time("available_from_time").notNull(), //"De tal hora "
  availableToTime: time("available_to_time").notNull(), //"Até tal hora "
  specialty: text("specialty").notNull(),
  appointmentPriceInCents: integer("appointment_price_in_cents").notNull(), //Em centavos para evitar problemas de precisão com números decimais
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// tabela de pacientes, cada paciente pertence a uma clínica e tem seus próprios dados pessoais e histórico de agendamentos
export const patientSexEnum = pgEnum("patient_sex", ["male", "female"]);
export const patientsTable = pgTable("patients", {
  id: uuid("id").defaultRandom().primaryKey(),
  clinicId: uuid("clinic_id")
    .notNull()
    .references(() => clinicsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  dateOfBirth: date("date_of_birth").notNull(),
  email: text("email").notNull(),
  phoneNumber: text("phone_number").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  sex: patientSexEnum("sex").notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// tabela de agendamentos, cada agendamento pertence a uma clínica, um paciente e um médico, e tem seus próprios dados de data e hora, status, etc.
export const appointmentsTable = pgTable("appointments", {
  id: uuid("id").defaultRandom().primaryKey(),
  date: timestamp("date").notNull(),
  clinicId: uuid("clinic_id")
    .notNull()
    .references(() => clinicsTable.id, { onDelete: "cascade" }),
  patientId: uuid("patient_id")
    .notNull()
    .references(() => patientsTable.id, { onDelete: "cascade" }),
  doctorId: uuid("doctor_id")
    .notNull()
    .references(() => doctorsTable.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// tabela de relacionamento entre usuários e clínicas, permitindo que um usuário tenha acesso a múltiplas clínicas e uma clínica tenha múltiplos usuários, facilitando o controle de acesso e a gestão de permissões no sistema.
export const usersToClinicsTable = pgTable("users_to_clinics", {
  userId: uuid("user_id")
    .notNull()
    .references(() => usersTable.id),
  clinicId: uuid("clinic_id")
    .notNull()
    .references(() => clinicsTable.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});
// fim das Tabelas


//Relacionamentos

// Definindo os relacionamentos entre as tabelas usando a função `relations` do Drizzle ORM, permitindo consultas mais complexas e eficientes ao banco de dados, como buscar uma clínica junto com seus médicos e pacientes, ou um paciente junto com seus agendamentos e o médico responsável.
export const usersTableRelations = relations(usersTable, ({ many }) => ({
  usersToClinics: many(usersToClinicsTable),
}));


// Cada clínica pode ter múltiplos médicos, pacientes e agendamentos, e múltiplos usuários associados a ela através da tabela de relacionamento `users_to_clinics`.
export const clinicsTableRelations = relations(clinicsTable, ({ many }) => ({
  doctors: many(doctorsTable),
  patients: many(patientsTable),
  appointments: many(appointmentsTable),
  usersToClinics: many(usersToClinicsTable),
}));

// Cada médico pertence a uma clínica e tem suas próprias especialidades, horários de atendimento e preços, e pode ter múltiplos agendamentos associados a ele.
export const doctorsTableRelations = relations(
  doctorsTable,
  ({ one, many }) => ({
    clinic: one(clinicsTable, {
      fields: [doctorsTable.clinicId],
      references: [clinicsTable.id],
    }),
    appointments: many(appointmentsTable),
  }),
);

// Cada paciente pertence a uma clínica e tem seus próprios dados pessoais e histórico de agendamentos, permitindo consultas como buscar um paciente junto com seus agendamentos e a clínica a que pertence.
export const patientsTableRelations = relations(
  patientsTable,
  ({ one, many }) => ({
    clinic: one(clinicsTable, {
      fields: [patientsTable.clinicId],
      references: [clinicsTable.id],
    }),
    appointments: many(appointmentsTable),
  }),
);

// Cada agendamento pertence a uma clínica, um paciente e um médico, e tem seus próprios dados de data e hora, status, etc., permitindo consultas complexas como buscar um agendamento junto com os dados do paciente e do médico responsável.
export const appointmentsTableRelations = relations(
  appointmentsTable,
  ({ one }) => ({
    clinic: one(clinicsTable, {
      fields: [appointmentsTable.clinicId],
      references: [clinicsTable.id],
    }),
    patient: one(patientsTable, {
      fields: [appointmentsTable.patientId],
      references: [patientsTable.id],
    }),
    doctor: one(doctorsTable, {
      fields: [appointmentsTable.doctorId],
      references: [doctorsTable.id],
    }),
  }),
);

// Cada paciente pertence a uma clínica e tem seus próprios dados pessoais e histórico de agendamentos, permitindo consultas como buscar um paciente junto com seus agendamentos e a clínica a que pertence.
export const usersToClinicsTableRelations = relations(
  usersToClinicsTable,
  ({ one }) => ({
    user: one(usersTable, {
      fields: [usersToClinicsTable.userId],
      references: [usersTable.id],
    }),
    clinic: one(clinicsTable, {
      fields: [usersToClinicsTable.clinicId],
      references: [clinicsTable.id],
    }),
  }),
);







