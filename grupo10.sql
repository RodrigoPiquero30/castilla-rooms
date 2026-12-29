--
-- PostgreSQL database dump
--

\restrict vCLcMAIA5F0DvHTLf1Ux3fMBuq1LaTL9kHeoC1TwIJoAudxlWi8jbULsYcdpmpR

-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

-- Started on 2026-06-15 14:48:14

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 219 (class 1259 OID 17189)
-- Name: admins; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.admins (
    usuario text NOT NULL,
    password_hash text NOT NULL
);


ALTER TABLE public.admins OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 17215)
-- Name: agencias; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.agencias (
    id text NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    razon_social text NOT NULL,
    cif text NOT NULL,
    domicilio_social text NOT NULL,
    nombre_contacto text NOT NULL,
    telefono text NOT NULL,
    estado text DEFAULT 'sin_verificar'::text NOT NULL,
    fecha_registro timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.agencias OWNER TO postgres;

--
-- TOC entry 222 (class 1259 OID 17234)
-- Name: apartamentos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.apartamentos (
    id text NOT NULL,
    nombre text NOT NULL,
    municipio text NOT NULL,
    provincia text NOT NULL,
    descripcion text NOT NULL,
    precio_noche numeric(10,2) NOT NULL,
    estrellas integer DEFAULT 0 NOT NULL,
    activo boolean DEFAULT true NOT NULL,
    id_agencia text NOT NULL
);


ALTER TABLE public.apartamentos OWNER TO postgres;

--
-- TOC entry 220 (class 1259 OID 17198)
-- Name: clientes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.clientes (
    id text NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    nombre text NOT NULL,
    apellidos text NOT NULL,
    dni text NOT NULL,
    telefono text NOT NULL,
    fecha_nacimiento timestamp(3) without time zone NOT NULL,
    fecha_registro timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.clientes OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 17252)
-- Name: reservas; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.reservas (
    id text NOT NULL,
    fecha_checkin timestamp(3) without time zone NOT NULL,
    fecha_checkout timestamp(3) without time zone NOT NULL,
    importe_total numeric(10,2) NOT NULL,
    estado text NOT NULL,
    fecha_reserva timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    id_cliente text NOT NULL,
    id_apartamento text NOT NULL
);


ALTER TABLE public.reservas OWNER TO postgres;

--
-- TOC entry 224 (class 1259 OID 17268)
-- Name: transacciones; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.transacciones (
    id text NOT NULL,
    estado_pago text NOT NULL,
    importe numeric(10,2) NOT NULL,
    moneda text NOT NULL,
    titular_tarjeta text NOT NULL,
    ultimos4_digitos text NOT NULL,
    "timestamp" timestamp(3) without time zone NOT NULL,
    id_reserva text NOT NULL
);


ALTER TABLE public.transacciones OWNER TO postgres;

--
-- TOC entry 5049 (class 0 OID 17189)
-- Dependencies: 219
-- Data for Name: admins; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.admins VALUES ('admin', '$2b$10$5G0SI7eIS4wlZLsluvYwvuuoIQTfwSrvVRdbxIt0a8RAv3E8TsUMm');


--
-- TOC entry 5051 (class 0 OID 17215)
-- Dependencies: 221
-- Data for Name: agencias; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.agencias VALUES ('a70c1e6a-7b38-4996-b859-9f6b468bae2a', 'agencia7@castillarooms.com', '$2b$10$ac6TlwleGFnZrs6YFQQCm.zbvAv01wyQve8b9WxnRx0j/s4gth8NG', 'Turismo Castilla 7 S.L.', 'B10777777', 'Calle Mayor 70, Valladolid', 'Contacto7 Perez', '910054439', 'sin_verificar', '2026-06-13 20:17:43.255');
INSERT INTO public.agencias VALUES ('e6f99b1c-1c91-4e97-a709-1c2da34a8eed', 'agencia8@castillarooms.com', '$2b$10$ac6TlwleGFnZrs6YFQQCm.zbvAv01wyQve8b9WxnRx0j/s4gth8NG', 'Turismo Castilla 8 S.L.', 'B10888888', 'Calle Mayor 80, Zamora', 'Contacto8 Perez', '910062216', 'sin_verificar', '2026-06-13 20:17:43.258');
INSERT INTO public.agencias VALUES ('234f8f80-51ad-4af2-b4b5-0dcf985dcc66', 'agencia9@castillarooms.com', '$2b$10$ac6TlwleGFnZrs6YFQQCm.zbvAv01wyQve8b9WxnRx0j/s4gth8NG', 'Turismo Castilla 9 S.L.', 'B10999999', 'Calle Mayor 90, Ávila', 'Contacto9 Perez', '910069993', 'bloqueada', '2026-06-13 20:17:43.26');
INSERT INTO public.agencias VALUES ('dd1bd76a-d495-4ddd-b002-fb957b91acd4', 'agencia10@castillarooms.com', '$2b$10$ac6TlwleGFnZrs6YFQQCm.zbvAv01wyQve8b9WxnRx0j/s4gth8NG', 'Turismo Castilla 10 S.L.', 'B11111110', 'Calle Mayor 100, Burgos', 'Contacto10 Perez', '910077770', 'bloqueada', '2026-06-13 20:17:43.261');
INSERT INTO public.agencias VALUES ('9c3710a8-b414-4457-894d-0a0f8c4b6c1f', 'ab@gmail.com', '$2b$10$WWntxMnjQ455tqFncA2.TOGj3oj8eXedbfaRlS6ZHKUXUEJ/I.R7e', 'Apartamentos Test', 'Y12129319', 'Casa de Paco', 'Javier Zama', '63902827236', 'verificado', '2026-06-13 21:39:53.098');
INSERT INTO public.agencias VALUES ('9540e263-f79d-47e3-899d-671507ceadb4', 'agencia6@castillarooms.com', '$2b$10$ac6TlwleGFnZrs6YFQQCm.zbvAv01wyQve8b9WxnRx0j/s4gth8NG', 'Turismo Castilla 6 S.L.', 'B10666666', 'Calle Mayor 60, Soria', 'Contacto6 Perez', '910046662', 'eliminado', '2026-06-13 20:17:43.253');
INSERT INTO public.agencias VALUES ('dc945e92-cc65-454b-9af8-58627d3ec371', 'agencia2@castillarooms.com', '$2b$10$ac6TlwleGFnZrs6YFQQCm.zbvAv01wyQve8b9WxnRx0j/s4gth8NG', 'Turismo Castilla 2 S.L.', 'B10222222', 'Calle Mayor 20, León', 'Contacto2 Perez', '910015554', 'bloqueada', '2026-06-13 20:17:43.242');
INSERT INTO public.agencias VALUES ('164e6588-7e57-4bcf-a919-856b03901de9', 'abcd@gmail.com', '$2b$10$KDx1NdAglLdMCOHozE1.4Oo35.c/UV6GwKsH.FJZ8uBbfZ9d6FKFS', 'Agencia CYL', 'B29028131', 'Santa Eulalia', 'Juan José', '62524217812', 'sin_verificar', '2026-06-15 11:15:17.242');
INSERT INTO public.agencias VALUES ('d4036b3b-f437-4327-806c-55cdd491bb73', 'agencia1@castillarooms.com', '$2b$10$ac6TlwleGFnZrs6YFQQCm.zbvAv01wyQve8b9WxnRx0j/s4gth8NG', 'Turismo Castilla 1 S.L.', 'B10111111', 'Calle Mayor 10, Burgos', 'Contacto1 Perez', '910007777', 'verificado', '2026-06-13 20:17:43.239');
INSERT INTO public.agencias VALUES ('ae9771c5-9363-40cd-b2a4-ab049d35bad1', 'agencia3@castillarooms.com', '$2b$10$ac6TlwleGFnZrs6YFQQCm.zbvAv01wyQve8b9WxnRx0j/s4gth8NG', 'Turismo Castilla 3 S.L.', 'B10333333', 'Calle Mayor 30, Palencia', 'Contacto3 Perez', '910023331', 'verificado', '2026-06-13 20:17:43.244');
INSERT INTO public.agencias VALUES ('af294b34-959c-4aa9-a4c9-7e897c1f459b', 'agencia4@castillarooms.com', '$2b$10$ac6TlwleGFnZrs6YFQQCm.zbvAv01wyQve8b9WxnRx0j/s4gth8NG', 'Turismo Castilla 4 S.L.', 'B10444444', 'Calle Mayor 40, Salamanca', 'Contacto4 Perez', '910031108', 'verificado', '2026-06-13 20:17:43.247');
INSERT INTO public.agencias VALUES ('fe5a9d5d-8ec4-4bb8-8a7f-f91ae2240147', 'agencia5@castillarooms.com', '$2b$10$ac6TlwleGFnZrs6YFQQCm.zbvAv01wyQve8b9WxnRx0j/s4gth8NG', 'Turismo Castilla 5 S.L.', 'B10555555', 'Calle Mayor 50, Segovia', 'Contacto5 Perez', '910038885', 'verificado', '2026-06-13 20:17:43.249');


--
-- TOC entry 5052 (class 0 OID 17234)
-- Dependencies: 222
-- Data for Name: apartamentos; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.apartamentos VALUES ('f2a6b76f-5fd5-4c45-96ea-e224b47924b4', 'Casa Rural El Roble', 'Penafiel', 'Valladolid', 'Encantadora casa rural con jardin y chimenea en el corazon de la Ribera del Duero.', 85.00, 4, true, 'd4036b3b-f437-4327-806c-55cdd491bb73');
INSERT INTO public.apartamentos VALUES ('1ea94061-e2ee-4698-876e-fb121039191d', 'Cabana del Pinar', 'Navaluenga', 'Avila', 'Cabana rustica en el pinar con vistas a la Sierra de Gredos.', 70.00, 4, true, 'af294b34-959c-4aa9-a4c9-7e897c1f459b');
INSERT INTO public.apartamentos VALUES ('add941cf-e914-470d-9570-dacdd6c29fed', 'Estudio Leon Historico', 'Leon', 'Leon', 'Estudio acogedor en el barrio gotico, cerca de la Catedral de Leon.', 55.00, 3, true, 'fe5a9d5d-8ec4-4bb8-8a7f-f91ae2240147');
INSERT INTO public.apartamentos VALUES ('e058ec43-e47e-4b02-81f9-bc88eb9d2f63', 'Refugio de Soria', 'Soria', 'Soria', 'Refugio tranquilo junto a las Lagunas de Urbion, perfecto para desconectar.', 48.00, 2, true, 'af294b34-959c-4aa9-a4c9-7e897c1f459b');
INSERT INTO public.apartamentos VALUES ('618e9e0b-947e-4424-b630-2a81a59dd34b', 'Casa de Piedra Ribera', 'Aranda de Duero', 'Burgos', 'Casa de piedra tradicional en la capital del lechazo, con bodega incluida.', 90.00, 5, true, 'fe5a9d5d-8ec4-4bb8-8a7f-f91ae2240147');
INSERT INTO public.apartamentos VALUES ('d56ce33c-f7eb-4abd-a286-71815359ed5b', 'Apartamento Avila Murallas', 'Avila', 'Avila', 'Apartamento historico con vistas a las famosas murallas medievales de Avila.', 80.00, 4, true, 'd4036b3b-f437-4327-806c-55cdd491bb73');
INSERT INTO public.apartamentos VALUES ('dd51b14f-3aea-4ba5-9dbe-378af9eb54db', 'Estudio Valladolid Moderno', 'Valladolid', 'Valladolid', 'Estudio minimalista en el barrio de las Delicias con todas las comodidades.', 50.00, 2, true, 'ae9771c5-9363-40cd-b2a4-ab049d35bad1');
INSERT INTO public.apartamentos VALUES ('70e742be-b728-452d-93a5-aef8aad32033', 'Finca Ecologica Zamora', 'Benavente', 'Zamora', 'Finca ecologica con huerto propio y animales de granja, turismo sostenible.', 75.00, 3, true, 'af294b34-959c-4aa9-a4c9-7e897c1f459b');
INSERT INTO public.apartamentos VALUES ('c2c4834b-805a-4079-9dae-c9b615f7839f', 'Atico Leon Gastronomico', 'Leon', 'Leon', 'Atico con terraza en el Barrio Humedo, epicentro de la gastronomia leonesa.', 88.00, 4, true, 'fe5a9d5d-8ec4-4bb8-8a7f-f91ae2240147');
INSERT INTO public.apartamentos VALUES ('2283e2c1-4516-46ed-8361-ca36d9d164cf', 'Duplex Palencia Centro', 'Palencia', 'Palencia', 'Duplex luminoso con terraza en el centro de Palencia.', 72.00, 4, true, 'ae9771c5-9363-40cd-b2a4-ab049d35bad1');
INSERT INTO public.apartamentos VALUES ('3686d049-8103-4089-8bed-50346595240e', 'Loft Salamanca Universidad', 'Salamanca', 'Salamanca', 'Loft de diseno junto al edificio historico de la Universidad de Salamanca.', 95.00, 3, true, 'ae9771c5-9363-40cd-b2a4-ab049d35bad1');
INSERT INTO public.apartamentos VALUES ('7b0521e4-caf1-4255-810a-8990b7627467', 'Villa Segovia Premium', 'Segovia', 'Segovia', 'Villa de lujo con piscina privada y vistas al Acueducto romano.', 150.00, 2, true, 'd4036b3b-f437-4327-806c-55cdd491bb73');
INSERT INTO public.apartamentos VALUES ('3452f200-2c2a-41e2-9b4f-5deff755db75', 'Apartamento La Atalaya', 'Trescasas', 'Segovia', 'Apartamento rural de 50 m2 con dos dormitorios, cuarto de baño y salón cocina', 60.00, 5, true, '9c3710a8-b414-4457-894d-0a0f8c4b6c1f');
INSERT INTO public.apartamentos VALUES ('4f628a83-6972-40e8-917d-262a4ce87407', 'Apartamento Acueducto', 'Segovia', 'Segovia', 'Apartamento lujoso con vistas al acueducto', 70.00, 3, true, '9c3710a8-b414-4457-894d-0a0f8c4b6c1f');
INSERT INTO public.apartamentos VALUES ('01f91954-bd90-4b47-aef4-4bdf64e53c8b', 'Apartamento Alcazar', 'Segovia', 'Segovia', 'Precio apartamento con vistas al Alcázar', 120.50, 4, false, '9c3710a8-b414-4457-894d-0a0f8c4b6c1f');
INSERT INTO public.apartamentos VALUES ('6675c389-2ffb-4bfc-aaa3-3eb3fc3562dc', 'Apartamento La Muralla', 'Avila', 'Ávila', 'Apartamento con vistas a la Muralla', 56.00, 0, true, '9c3710a8-b414-4457-894d-0a0f8c4b6c1f');
INSERT INTO public.apartamentos VALUES ('10cdbdc2-7f3f-4b9d-bc8b-d2f8ad360093', 'Apartamento Centro Burgos', 'Burgos', 'Burgos', 'Moderno apartamento en el casco historico, a dos pasos de la catedral.', 65.00, 3, false, 'dc945e92-cc65-454b-9af8-58627d3ec371');
INSERT INTO public.apartamentos VALUES ('0a918ff9-ccd5-499f-8bf4-4e8581402cab', 'Apartamento Zamora Romanico', 'Zamora', 'Zamora', 'Apartamento renovado en el barrio romanico, rodeado de iglesias medievales.', 60.00, 4, false, 'dc945e92-cc65-454b-9af8-58627d3ec371');
INSERT INTO public.apartamentos VALUES ('4395c195-7a4a-4acf-bb15-3ef832bf956b', 'Chalet Sierra de Francia', 'La Alberca', 'Salamanca', 'Chalet rural en el Parque Natural de la Sierra de Francia.', 110.00, 5, false, 'dc945e92-cc65-454b-9af8-58627d3ec371');


--
-- TOC entry 5050 (class 0 OID 17198)
-- Dependencies: 220
-- Data for Name: clientes; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.clientes VALUES ('d32c43e3-1683-4499-a14a-76f0ceff137e', 'cliente3@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre3', 'Apellido3 Garcia', '10333333D', '610029997', '1978-04-15 00:00:00', '2026-06-13 20:17:43.11');
INSERT INTO public.clientes VALUES ('32929586-c28e-4a84-b5fc-b3e7edfe6b74', 'cliente4@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre4', 'Apellido4 Garcia', '10444444E', '610039996', '1979-05-15 00:00:00', '2026-06-13 20:17:43.113');
INSERT INTO public.clientes VALUES ('ba433522-cb31-41c5-a23b-a9ee147826fd', 'cliente5@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre5', 'Apellido5 Garcia', '10555555F', '610049995', '1980-06-15 00:00:00', '2026-06-13 20:17:43.114');
INSERT INTO public.clientes VALUES ('8d44fb29-f8e6-47a3-b271-5c7dbc8aa245', 'cliente6@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre6', 'Apellido6 Garcia', '10666666G', '610059994', '1981-07-15 00:00:00', '2026-06-13 20:17:43.116');
INSERT INTO public.clientes VALUES ('21a973e6-31f6-4f8e-897a-3dd4ccf029db', 'cliente7@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre7', 'Apellido7 Garcia', '10777777H', '610069993', '1982-08-15 00:00:00', '2026-06-13 20:17:43.119');
INSERT INTO public.clientes VALUES ('8ea25bf2-3aad-41ec-90ac-be563a618f22', 'cliente8@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre8', 'Apellido8 Garcia', '10888888I', '610079992', '1983-09-15 00:00:00', '2026-06-13 20:17:43.122');
INSERT INTO public.clientes VALUES ('b929e4b7-5d2f-4a85-81a9-a11f99e2ff00', 'cliente1@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre1', 'Apellido1 Garcia', '10111111B', '610009999', '1976-02-15 00:00:00', '2026-06-13 20:17:43.102');
INSERT INTO public.clientes VALUES ('dc2599b0-0b34-498b-9677-9dd71bdf545f', 'cliente2@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre2', 'Apellido2 Garcia', '10222222C', '610019998', '1977-03-15 00:00:00', '2026-06-13 20:17:43.108');
INSERT INTO public.clientes VALUES ('728a490d-a976-42c4-abea-1355cf629614', 'cliente9@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre9', 'Apellido9 Garcia', '10999999J', '610089991', '1984-10-15 00:00:00', '2026-06-13 20:17:43.124');
INSERT INTO public.clientes VALUES ('b875f16a-d639-45a6-b01a-41b9228d5a9b', 'cliente10@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre10', 'Apellido10 Garcia', '11111110K', '610099990', '1985-11-15 00:00:00', '2026-06-13 20:17:43.125');
INSERT INTO public.clientes VALUES ('fed24602-d1b1-449b-811b-6b9ae4f909e1', 'cliente11@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre11', 'Apellido11 Garcia', '11222221L', '610109989', '1986-12-15 00:00:00', '2026-06-13 20:17:43.127');
INSERT INTO public.clientes VALUES ('a493cbe7-4e5c-4563-af0b-aa9eb48e6b34', 'cliente12@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre12', 'Apellido12 Garcia', '11333332M', '610119988', '1987-01-15 00:00:00', '2026-06-13 20:17:43.128');
INSERT INTO public.clientes VALUES ('1ccb1025-d415-4051-9167-e016dddb9dad', 'cliente13@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre13', 'Apellido13 Garcia', '11444443N', '610129987', '1988-02-15 00:00:00', '2026-06-13 20:17:43.13');
INSERT INTO public.clientes VALUES ('11dc61b7-9828-4282-ac29-bdb8af5918bc', 'cliente14@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre14', 'Apellido14 Garcia', '11555554O', '610139986', '1989-03-15 00:00:00', '2026-06-13 20:17:43.131');
INSERT INTO public.clientes VALUES ('0311571a-2402-4ae6-845d-62bc7fc4f67d', 'cliente15@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre15', 'Apellido15 Garcia', '11666665P', '610149985', '1990-04-15 00:00:00', '2026-06-13 20:17:43.133');
INSERT INTO public.clientes VALUES ('34c408e8-49e3-48c0-bb5b-b886d67004f3', 'cliente16@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre16', 'Apellido16 Garcia', '11777776Q', '610159984', '1991-05-15 00:00:00', '2026-06-13 20:17:43.135');
INSERT INTO public.clientes VALUES ('44123414-d457-43c2-93b8-3756bc208239', 'cliente17@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre17', 'Apellido17 Garcia', '11888887R', '610169983', '1992-06-15 00:00:00', '2026-06-13 20:17:43.138');
INSERT INTO public.clientes VALUES ('0fc0f0b4-1f24-49e3-921a-c2b70f51e84e', 'cliente18@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre18', 'Apellido18 Garcia', '11999998S', '610179982', '1993-07-15 00:00:00', '2026-06-13 20:17:43.139');
INSERT INTO public.clientes VALUES ('ca3cd673-5178-439b-910e-096e0e0ccba3', 'cliente19@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre19', 'Apellido19 Garcia', '12111109T', '610189981', '1994-08-15 00:00:00', '2026-06-13 20:17:43.141');
INSERT INTO public.clientes VALUES ('9deda771-d078-48cd-b3a8-e1800cb50a72', 'cliente20@castillarooms.com', '$2b$10$NU/w.qbzm60y52.7nD//xeT2FFiGanUB0xl/HQTb5sJnfZQ07/.WG', 'Nombre20', 'Apellido20 Garcia', '12222220U', '610199980', '1975-09-15 00:00:00', '2026-06-13 20:17:43.143');
INSERT INTO public.clientes VALUES ('c54229ba-798f-43f4-a238-4682a0ca53e4', 'j.zamarron.m@gmail.com', '$2b$10$U6k/yc4dBZorvpfz7K5voOXNRxK8r0LREREW.ZmGEyHFnu9InSxdu', 'Javier', 'Zamarron', '79209289P', '620702278', '2005-05-26 00:00:00', '2026-06-13 20:26:06.355');
INSERT INTO public.clientes VALUES ('413ad9a6-5d0e-4226-8047-a1d0064637c9', 'Prueba@gmail.com', '$2b$10$gxDobWss0ooMKq2eF7vpZuKH.jyOWfR/K5I9CPCBjZ85MSJj9yRqi', 'Juan', 'Martín', '89908211N', '622189902121', '2008-03-13 00:00:00', '2026-06-13 20:40:05.541');
INSERT INTO public.clientes VALUES ('cd347a23-b0d9-4897-9ecc-e7bc653ab63c', 'eliminado_cd347a23-b0d9-4897-9ecc-e7bc653ab63c@castilla.rooms.local', 'ACCOUNT_DELETED', 'Cuenta', 'eliminada', 'ELIMINADO_cd347a23', '000000000', '2003-04-12 00:00:00', '2026-06-14 15:37:38.762');


--
-- TOC entry 5053 (class 0 OID 17252)
-- Dependencies: 223
-- Data for Name: reservas; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.reservas VALUES ('e0022861-d2cd-4d74-8f69-eb8a4f6f2c5a', '2026-06-14 00:00:00', '2026-06-15 00:00:00', 90.00, 'confirmada', '2026-06-13 20:27:46.479', 'c54229ba-798f-43f4-a238-4682a0ca53e4', '618e9e0b-947e-4424-b630-2a81a59dd34b');
INSERT INTO public.reservas VALUES ('7c843ff8-a0fb-47d9-a4a9-12c713500fd7', '2026-06-14 00:00:00', '2026-06-17 00:00:00', 180.00, 'confirmada', '2026-06-13 21:48:19.788', 'c54229ba-798f-43f4-a238-4682a0ca53e4', '3452f200-2c2a-41e2-9b4f-5deff755db75');
INSERT INTO public.reservas VALUES ('5027ee2b-b781-404e-8855-2835558adc6f', '2026-06-18 00:00:00', '2026-06-21 00:00:00', 330.00, 'cancelada', '2026-06-13 21:50:07.228', 'c54229ba-798f-43f4-a238-4682a0ca53e4', '4395c195-7a4a-4acf-bb15-3ef832bf956b');
INSERT INTO public.reservas VALUES ('2a533ada-4fd5-4452-9abe-fc09a9caa871', '2026-06-18 00:00:00', '2026-06-21 00:00:00', 180.00, 'confirmada', '2026-06-13 22:26:03.992', 'c54229ba-798f-43f4-a238-4682a0ca53e4', '3452f200-2c2a-41e2-9b4f-5deff755db75');
INSERT INTO public.reservas VALUES ('f2870ab2-96f3-45f2-9ce8-0badb72de943', '2026-06-18 00:00:00', '2026-06-21 00:00:00', 270.00, 'confirmada', '2026-06-13 22:27:58.046', 'c54229ba-798f-43f4-a238-4682a0ca53e4', '618e9e0b-947e-4424-b630-2a81a59dd34b');
INSERT INTO public.reservas VALUES ('7c2db4fe-dd89-418c-82ec-96045267719e', '2026-07-03 00:00:00', '2026-08-07 00:00:00', 2100.00, 'cancelada', '2026-06-13 23:05:20.621', 'c54229ba-798f-43f4-a238-4682a0ca53e4', '3452f200-2c2a-41e2-9b4f-5deff755db75');
INSERT INTO public.reservas VALUES ('70125053-fa13-4cf6-b3a6-77ff5650168a', '2026-07-03 00:00:00', '2026-07-05 00:00:00', 120.00, 'confirmada', '2026-06-13 23:06:40.594', 'c54229ba-798f-43f4-a238-4682a0ca53e4', '3452f200-2c2a-41e2-9b4f-5deff755db75');
INSERT INTO public.reservas VALUES ('783a3d2c-6403-4af6-bc0e-6c3d627307c2', '2026-06-30 00:00:00', '2026-07-03 00:00:00', 270.00, 'cancelada', '2026-06-14 15:19:56.2', 'c54229ba-798f-43f4-a238-4682a0ca53e4', '618e9e0b-947e-4424-b630-2a81a59dd34b');
INSERT INTO public.reservas VALUES ('0dfcf52a-8466-45a3-a61e-95ac78fe8175', '2026-06-16 00:00:00', '2026-06-19 00:00:00', 210.00, 'confirmada', '2026-06-14 15:21:03.707', 'c54229ba-798f-43f4-a238-4682a0ca53e4', '1ea94061-e2ee-4698-876e-fb121039191d');
INSERT INTO public.reservas VALUES ('fb202ff2-7c34-4f0a-968a-375ef533d20a', '2026-06-17 00:00:00', '2026-06-20 00:00:00', 255.00, 'cancelada', '2026-06-14 15:38:11.795', 'cd347a23-b0d9-4897-9ecc-e7bc653ab63c', 'f2a6b76f-5fd5-4c45-96ea-e224b47924b4');
INSERT INTO public.reservas VALUES ('cbe404cd-608d-4deb-8100-25fa2fa4be74', '2026-06-22 00:00:00', '2026-06-26 00:00:00', 380.00, 'confirmada', '2026-06-15 09:25:50.616', 'c54229ba-798f-43f4-a238-4682a0ca53e4', '3686d049-8103-4089-8bed-50346595240e');
INSERT INTO public.reservas VALUES ('eab4c1fa-c8d0-4e77-9e24-e7c2620c5ec8', '2026-06-19 00:00:00', '2026-06-24 00:00:00', 350.00, 'confirmada', '2026-06-15 09:42:50.784', 'c54229ba-798f-43f4-a238-4682a0ca53e4', '4f628a83-6972-40e8-917d-262a4ce87407');


--
-- TOC entry 5054 (class 0 OID 17268)
-- Dependencies: 224
-- Data for Name: transacciones; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.transacciones VALUES ('5291c506-74af-429e-8c53-a6acd43a1917', 'approved', 90.00, 'EUR', 'JAVIER ZAMARRON MATEO', '3123', '2026-06-13 20:27:46.455', 'e0022861-d2cd-4d74-8f69-eb8a4f6f2c5a');
INSERT INTO public.transacciones VALUES ('c2018cc1-3947-4f78-81d4-6d98a27b7fb1', 'approved', 180.00, 'EUR', 'JAVIER ZAMARRON', '8361', '2026-06-13 21:48:19.643', '7c843ff8-a0fb-47d9-a4a9-12c713500fd7');
INSERT INTO public.transacciones VALUES ('00b752eb-463d-449e-b535-3991380edb27', 'approved', 330.00, 'EUR', 'JAVIER ZAMARRON MATEO', '7192', '2026-06-13 21:50:07.08', '5027ee2b-b781-404e-8855-2835558adc6f');
INSERT INTO public.transacciones VALUES ('fbcbfe0b-aad2-41b5-b6d8-e7c39be1dbab', 'approved', 180.00, 'EUR', 'JAVIER ZAMARRON', '3131', '2026-06-13 22:26:03.789', '2a533ada-4fd5-4452-9abe-fc09a9caa871');
INSERT INTO public.transacciones VALUES ('b0f0e917-38a2-4452-9df3-782f9429c81d', 'approved', 270.00, 'EUR', 'JAVIER ZAMARRON', '8349', '2026-06-13 22:27:57.842', 'f2870ab2-96f3-45f2-9ce8-0badb72de943');
INSERT INTO public.transacciones VALUES ('2c1af339-5de4-4fdc-bd09-557bf94704c5', 'approved', 2100.00, 'EUR', 'JAVIER ZAMARRON', '1923', '2026-06-13 23:05:20.357', '7c2db4fe-dd89-418c-82ec-96045267719e');
INSERT INTO public.transacciones VALUES ('4ee5ef35-52f6-49cb-8837-d14eaeb49d49', 'approved', 120.00, 'EUR', 'JAVIER ZAMARRON', '8927', '2026-06-13 23:06:40.331', '70125053-fa13-4cf6-b3a6-77ff5650168a');
INSERT INTO public.transacciones VALUES ('075327e4-f70e-4981-ba82-fc1e9de12825', 'approved', 270.00, 'EUR', 'sdsfd', '1938', '2026-06-14 15:19:57.269', '783a3d2c-6403-4af6-bc0e-6c3d627307c2');
INSERT INTO public.transacciones VALUES ('797fc243-5c74-4f69-9de6-387e115d38e8', 'approved', 210.00, 'EUR', 'JABIEEWRWERW', '2312', '2026-06-14 15:21:04.776', '0dfcf52a-8466-45a3-a61e-95ac78fe8175');
INSERT INTO public.transacciones VALUES ('11938e95-a008-4f08-bb43-e6113f76f27a', 'approved', 255.00, 'EUR', 'MARIA', '1313', '2026-06-14 15:38:12.837', 'fb202ff2-7c34-4f0a-968a-375ef533d20a');
INSERT INTO public.transacciones VALUES ('38908192-209f-47e2-8cca-e0d0b341bfaf', 'approved', 380.00, 'EUR', 'JAVIER', '3123', '2026-06-15 09:25:50.511', 'cbe404cd-608d-4deb-8100-25fa2fa4be74');
INSERT INTO public.transacciones VALUES ('64433651-a44c-4acd-9e16-d57c3d533452', 'approved', 350.00, 'EUR', 'JAVIER', '1231', '2026-06-15 09:42:50.658', 'eab4c1fa-c8d0-4e77-9e24-e7c2620c5ec8');


--
-- TOC entry 4882 (class 2606 OID 17197)
-- Name: admins admins_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admins
    ADD CONSTRAINT admins_pkey PRIMARY KEY (usuario);


--
-- TOC entry 4890 (class 2606 OID 17233)
-- Name: agencias agencias_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.agencias
    ADD CONSTRAINT agencias_pkey PRIMARY KEY (id);


--
-- TOC entry 4892 (class 2606 OID 17251)
-- Name: apartamentos apartamentos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.apartamentos
    ADD CONSTRAINT apartamentos_pkey PRIMARY KEY (id);


--
-- TOC entry 4886 (class 2606 OID 17214)
-- Name: clientes clientes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.clientes
    ADD CONSTRAINT clientes_pkey PRIMARY KEY (id);


--
-- TOC entry 4894 (class 2606 OID 17267)
-- Name: reservas reservas_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reservas
    ADD CONSTRAINT reservas_pkey PRIMARY KEY (id);


--
-- TOC entry 4897 (class 2606 OID 17282)
-- Name: transacciones transacciones_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.transacciones
    ADD CONSTRAINT transacciones_pkey PRIMARY KEY (id);


--
-- TOC entry 4887 (class 1259 OID 17286)
-- Name: agencias_cif_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX agencias_cif_key ON public.agencias USING btree (cif);


--
-- TOC entry 4888 (class 1259 OID 17285)
-- Name: agencias_email_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX agencias_email_key ON public.agencias USING btree (email);


--
-- TOC entry 4883 (class 1259 OID 17284)
-- Name: clientes_dni_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX clientes_dni_key ON public.clientes USING btree (dni);


--
-- TOC entry 4884 (class 1259 OID 17283)
-- Name: clientes_email_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX clientes_email_key ON public.clientes USING btree (email);


--
-- TOC entry 4895 (class 1259 OID 17287)
-- Name: transacciones_id_reserva_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX transacciones_id_reserva_key ON public.transacciones USING btree (id_reserva);


--
-- TOC entry 4898 (class 2606 OID 17288)
-- Name: apartamentos apartamentos_id_agencia_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.apartamentos
    ADD CONSTRAINT apartamentos_id_agencia_fkey FOREIGN KEY (id_agencia) REFERENCES public.agencias(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4899 (class 2606 OID 17298)
-- Name: reservas reservas_id_apartamento_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reservas
    ADD CONSTRAINT reservas_id_apartamento_fkey FOREIGN KEY (id_apartamento) REFERENCES public.apartamentos(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4900 (class 2606 OID 17293)
-- Name: reservas reservas_id_cliente_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reservas
    ADD CONSTRAINT reservas_id_cliente_fkey FOREIGN KEY (id_cliente) REFERENCES public.clientes(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4901 (class 2606 OID 17303)
-- Name: transacciones transacciones_id_reserva_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.transacciones
    ADD CONSTRAINT transacciones_id_reserva_fkey FOREIGN KEY (id_reserva) REFERENCES public.reservas(id) ON UPDATE CASCADE ON DELETE RESTRICT;


-- Completed on 2026-06-15 14:48:15

--
-- PostgreSQL database dump complete
--

\unrestrict vCLcMAIA5F0DvHTLf1Ux3fMBuq1LaTL9kHeoC1TwIJoAudxlWi8jbULsYcdpmpR

