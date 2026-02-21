-- MySQL dump 10.13  Distrib 8.0.44, for Win64 (x86_64)
--
-- Host: localhost    Database: fleetflow
-- ------------------------------------------------------
-- Server version	8.0.44

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','manager','dispatcher') NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Admin','www.sujalpanchal2507@gmail.com','scrypt:32768:8:1$vrfbeBZIA34iSbuW$0e0e903ff710e2a365778bee77f7f84d497559c0831a2bf9f980a85c6efcd08618b8d087590001d412dea6331ac8f7af855eb90008b501028d67fdf27835249b','admin','2026-02-21 05:00:40'),(2,'New User','sujalpanchal2507@gmail.com','scrypt:32768:8:1$8q0eBpHNEpxLfp1a$57c95480716446e93e252e5d79f558374ee88017daecc9142a1b1ff31aa3d2a9cd8108ce094fd6ea9ea7e0b52395dfb8e0a463da2fb9b5b450a44a2694154177','manager','2026-02-21 08:44:47'),(3,'New User','dhruv2020@gmail.com','scrypt:32768:8:1$yo3b90QQKsqm5Ng7$eddb67b45d6377eb64b5e1632e2e58b1252415981f3348495c537ce6c555ff80648252dee3825dfeb0311d63446f1a4eaa1d19ac27f7f9cc5fa460bcd5fb6ce2','admin','2026-02-21 11:39:30'),(4,'New User','dhruv123@gmail.com','scrypt:32768:8:1$UbG5g2djJmxEPOS7$adec274a2acb610a0c526f4221904e4320de72f8fbc6118b5b3542c8d5803d8a815611e1de444ae45eef678a6416faee6086faec7815748e6f7434ddea92be0d','admin','2026-02-21 12:07:33');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-02-21 17:45:01
