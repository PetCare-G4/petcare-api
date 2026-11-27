# PetCare - API

Servicio API REST para la administración y seguimiento de mascotas, desarrollado como parte del proyecto académico PetCare.

## Descripción

PetCare API es un servicio backend encargado de procesar las solicitudes relacionadas con la información de las mascotas y sus registros.

Este repositorio contiene el desarrollo de la API REST, responsable de gestionar las operaciones solicitadas por la aplicación web, validar la autenticación mediante JWT y comunicarse con la base de datos correspondiente.

## Tecnologías

- **Node.js:** entorno de ejecución de JavaScript.
- **Express.js:** framework para desarrollar la API REST.
- **PostgreSQL:** almacenamiento de información de mascotas y sus registros.
- **JWT:** autenticación y validación de solicitudes.
- **pg (node-postgres):** conexión con PostgreSQL.

## Arquitectura

La API forma parte de una arquitectura basada en cuatro contenedores Docker:

1. **WebApp:** aplicación desarrollada con Flask.
2. **Base de datos WebApp:** PostgreSQL para usuarios y perfiles.
3. **API Service:** servicio REST desarrollado con Node.js y Express.
4. **Base de datos API:** PostgreSQL para la información de mascotas y sus registros.

La API recibe las solicitudes de la aplicación web, valida los permisos correspondientes y realiza las operaciones necesarias en su base de datos.
