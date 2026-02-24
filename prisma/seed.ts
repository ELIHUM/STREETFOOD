// prisma/seed.ts
// Données de test : 3 vendeuses, 12 plats, utilisateurs de test

import { PrismaClient, Role, OrderStatus, DeliveryMode, PaymentMethod } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Début du seed...');

  // Nettoyage
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.dishPhoto.deleteMany();
  await prisma.dish.deleteMany();
  await prisma.vendorProfile.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  const hash = (pwd: string) => bcrypt.hashSync(pwd, 10);

  // ==================== UTILISATEURS ====================

  const adminUser = await prisma.user.create({
    data: {
      name: 'Admin StreetFood',
      email: 'admin@streetfood.com',
      password: hash('Admin1234!'),
      role: Role.ADMIN,
    },
  });

  const clientUser = await prisma.user.create({
    data: {
      name: 'Marie Dupont',
      email: 'client@streetfood.com',
      password: hash('Client1234!'),
      role: Role.CLIENT,
    },
  });

  // ==================== VENDEUSES ====================

  // Vendeuse 1 - Cuisine congolaise
  const vendor1User = await prisma.user.create({
    data: {
      name: 'Mama Célestine',
      email: 'celestine@streetfood.com',
      password: hash('Vendor1234!'),
      role: Role.VENDOR,
    },
  });

  const vendor1 = await prisma.vendorProfile.create({
    data: {
      userId: vendor1User.id,
      shopName: "Chez Mama Célestine",
      bio: "Cuisinière passionnée depuis 20 ans, je vous propose les meilleures saveurs de Brazzaville. Chaque plat est préparé avec amour et des ingrédients frais du marché.",
      city: "Paris",
      neighborhood: "18ème arrondissement",
      address: "Marché de la Goutte d'Or, Paris",
      latitude: 48.8873,
      longitude: 2.3492,
      phone: "+33 6 12 34 56 78",
      whatsapp: "+33 6 12 34 56 78",
      cuisineTypes: ["Congo", "Afrique Centrale"],
      isActive: true,
      isVerified: true,
      avgRating: 4.8,
      totalReviews: 47,
      coverImage: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800",
      avatarImage: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=200",
    },
  });

  // Vendeuse 2 - Cuisine ivoirienne
  const vendor2User = await prisma.user.create({
    data: {
      name: 'Adjoa Konan',
      email: 'adjoa@streetfood.com',
      password: hash('Vendor1234!'),
      role: Role.VENDOR,
    },
  });

  const vendor2 = await prisma.vendorProfile.create({
    data: {
      userId: vendor2User.id,
      shopName: "Saveurs d'Abidjan",
      bio: "Native d'Abidjan, je partage les recettes authentiques de ma grand-mère. Attiéké, aloco, kedjenou... la Côte d'Ivoire dans votre assiette !",
      city: "Lyon",
      neighborhood: "Guillotière",
      address: "Marché de la Guillotière, Lyon",
      latitude: 45.7520,
      longitude: 4.8361,
      phone: "+33 7 98 76 54 32",
      whatsapp: "+33 7 98 76 54 32",
      cuisineTypes: ["Côte d'Ivoire", "Afrique de l'Ouest"],
      isActive: true,
      isVerified: true,
      avgRating: 4.9,
      totalReviews: 83,
      coverImage: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800",
      avatarImage: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200",
    },
  });

  // Vendeuse 3 - Cuisine malgache
  const vendor3User = await prisma.user.create({
    data: {
      name: 'Nirina Rasoamanana',
      email: 'nirina@streetfood.com',
      password: hash('Vendor1234!'),
      role: Role.VENDOR,
    },
  });

  const vendor3 = await prisma.vendorProfile.create({
    data: {
      userId: vendor3User.id,
      shopName: "Goût de Madagascar",
      bio: "Cuisine malgache traditionnelle et fusion. Je vous fais découvrir les saveurs uniques de la Grande Île : romazava, ravitoto, mofo gasy et bien plus !",
      city: "Marseille",
      neighborhood: "Noailles",
      address: "Cours Belsunce, Marseille",
      latitude: 43.2965,
      longitude: 5.3698,
      phone: "+33 6 55 44 33 22",
      cuisineTypes: ["Madagascar", "Océan Indien"],
      isActive: true,
      isVerified: false,
      avgRating: 4.6,
      totalReviews: 31,
      coverImage: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800",
      avatarImage: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=200",
    },
  });

  // ==================== PLATS ====================

  // Plats de Mama Célestine (Congo)
  const dish1 = await prisma.dish.create({
    data: {
      vendorId: vendor1.id,
      title: "Poulet Moambé Traditionnel",
      description: "Le plat emblématique du Congo ! Poulet mijoté dans une sauce à base de noix de palme, accompagné de riz blanc ou de fumbwa. Recette transmise de génération en génération.",
      price: 12.50,
      preparationTime: 45,
      portions: 8,
      quantityLeft: 6,
      cuisineType: "Congo",
      allergens: [],
      isHalal: true,
      avgRating: 4.9,
      totalReviews: 28,
    },
  });

  await prisma.dishPhoto.createMany({
    data: [
      { dishId: dish1.id, url: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600", isPrimary: true, order: 0 },
      { dishId: dish1.id, url: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600", order: 1 },
    ],
  });

  const dish2 = await prisma.dish.create({
    data: {
      vendorId: vendor1.id,
      title: "Saka-Saka aux Crevettes",
      description: "Feuilles de manioc pilées cuites avec des crevettes fraîches et de l'huile de palme. Servi avec de la pâte de maïs (ugali). Un classique de la cuisine congolaise.",
      price: 11.00,
      preparationTime: 60,
      portions: 6,
      quantityLeft: 4,
      cuisineType: "Congo",
      allergens: ["crustacés"],
      avgRating: 4.7,
      totalReviews: 19,
    },
  });

  await prisma.dishPhoto.create({
    data: { dishId: dish2.id, url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600", isPrimary: true, order: 0 },
  });

  const dish3 = await prisma.dish.create({
    data: {
      vendorId: vendor1.id,
      title: "Beignets de Banane Plantain",
      description: "Bananes plantains bien mûres, frites à la perfection. Croustillantes à l'extérieur, fondantes à l'intérieur. Accompagnement idéal ou snack savoureux. Portion de 6 pièces.",
      price: 5.50,
      preparationTime: 20,
      portions: 15,
      quantityLeft: 12,
      cuisineType: "Congo",
      allergens: [],
      isVegan: true,
      isVegetarian: true,
      avgRating: 4.8,
      totalReviews: 35,
    },
  });

  await prisma.dishPhoto.create({
    data: { dishId: dish3.id, url: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600", isPrimary: true, order: 0 },
  });

  const dish4 = await prisma.dish.create({
    data: {
      vendorId: vendor1.id,
      title: "Liboke de Poisson",
      description: "Poisson frais mariné aux épices (piment, ail, oignon, persil) et cuit à l'étouffée dans des feuilles de bananier. Une explosion de saveurs !",
      price: 14.00,
      preparationTime: 50,
      portions: 5,
      quantityLeft: 3,
      cuisineType: "Congo",
      allergens: ["poisson"],
      isHalal: true,
      avgRating: 4.6,
      totalReviews: 12,
    },
  });

  await prisma.dishPhoto.create({
    data: { dishId: dish4.id, url: "https://images.unsplash.com/photo-1559847844-5315695dadae?w=600", isPrimary: true, order: 0 },
  });

  // Plats d'Adjoa (Côte d'Ivoire)
  const dish5 = await prisma.dish.create({
    data: {
      vendorId: vendor2.id,
      title: "Kedjenou de Poulet",
      description: "Poulet fermier mijoté lentement avec des légumes (aubergines, poivrons, tomates) et des épices dans une cocotte fermée. La cuisine ivoirienne dans toute sa splendeur !",
      price: 13.00,
      preparationTime: 90,
      portions: 7,
      quantityLeft: 5,
      cuisineType: "Côte d'Ivoire",
      allergens: [],
      isHalal: true,
      avgRating: 5.0,
      totalReviews: 41,
    },
  });

  await prisma.dishPhoto.createMany({
    data: [
      { dishId: dish5.id, url: "https://images.unsplash.com/photo-1598103442097-8b74394b95c1?w=600", isPrimary: true, order: 0 },
    ],
  });

  const dish6 = await prisma.dish.create({
    data: {
      vendorId: vendor2.id,
      title: "Attiéké Poisson Braisé",
      description: "Semoule de manioc fermentée (attiéké) accompagnée d'un poisson braisé entier mariné aux épices, d'une salade fraîche et d'une sauce tomate pimentée. Le combo incontournable !",
      price: 10.50,
      preparationTime: 35,
      portions: 10,
      quantityLeft: 8,
      cuisineType: "Côte d'Ivoire",
      allergens: ["poisson"],
      avgRating: 4.9,
      totalReviews: 52,
    },
  });

  await prisma.dishPhoto.create({
    data: { dishId: dish6.id, url: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600", isPrimary: true, order: 0 },
  });

  const dish7 = await prisma.dish.create({
    data: {
      vendorId: vendor2.id,
      title: "Aloco (Banane Frite Sauce Tomate)",
      description: "Bananes plantains mûres frites accompagnées d'une sauce tomate maison aux oignons et piments. Peut être servi en accompagnement ou en plat végétarien complet.",
      price: 7.00,
      preparationTime: 25,
      portions: 12,
      quantityLeft: 10,
      cuisineType: "Côte d'Ivoire",
      allergens: [],
      isVegetarian: true,
      isVegan: true,
      avgRating: 4.8,
      totalReviews: 29,
    },
  });

  await prisma.dishPhoto.create({
    data: { dishId: dish7.id, url: "https://images.unsplash.com/photo-1548943487-a2e4e43b4853?w=600", isPrimary: true, order: 0 },
  });

  const dish8 = await prisma.dish.create({
    data: {
      vendorId: vendor2.id,
      title: "Garba au Thon",
      description: "Street food ivoirien par excellence ! Attiéké accompagné de thon en boîte ou frais, d'oignons, de tomates et d'une sauce épicée. Rapide, savoureux et économique.",
      price: 8.50,
      preparationTime: 15,
      portions: 20,
      quantityLeft: 18,
      cuisineType: "Côte d'Ivoire",
      allergens: ["poisson"],
      avgRating: 4.7,
      totalReviews: 38,
    },
  });

  await prisma.dishPhoto.create({
    data: { dishId: dish8.id, url: "https://images.unsplash.com/photo-1547592180-85f173990554?w=600", isPrimary: true, order: 0 },
  });

  // Plats de Nirina (Madagascar)
  const dish9 = await prisma.dish.create({
    data: {
      vendorId: vendor3.id,
      title: "Romazava (Ragoût Malgache)",
      description: "Le plat national de Madagascar ! Ragoût de bœuf avec des brèdes mafane (feuilles de cresson), de la tomate et des épices. Servi avec du riz blanc. Goût unique et profond.",
      price: 13.50,
      preparationTime: 75,
      portions: 6,
      quantityLeft: 4,
      cuisineType: "Madagascar",
      allergens: [],
      avgRating: 4.7,
      totalReviews: 15,
    },
  });

  await prisma.dishPhoto.create({
    data: { dishId: dish9.id, url: "https://images.unsplash.com/photo-1574484284002-952d92456975?w=600", isPrimary: true, order: 0 },
  });

  const dish10 = await prisma.dish.create({
    data: {
      vendorId: vendor3.id,
      title: "Ravitoto au Porc",
      description: "Feuilles de manioc pilées cuites avec de la viande de porc et du lait de coco. Un plat riche et savoureux très apprécié dans les grandes occasions à Madagascar.",
      price: 12.00,
      preparationTime: 90,
      portions: 5,
      quantityLeft: 3,
      cuisineType: "Madagascar",
      allergens: [],
      avgRating: 4.5,
      totalReviews: 9,
    },
  });

  await prisma.dishPhoto.create({
    data: { dishId: dish10.id, url: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600", isPrimary: true, order: 0 },
  });

  const dish11 = await prisma.dish.create({
    data: {
      vendorId: vendor3.id,
      title: "Mofo Gasy (Beignets Malgaches)",
      description: "Petits beignets ronds traditionnels malgaches à base de riz fermenté. Moelleux, légèrement sucrés, parfaits au petit-déjeuner ou en goûter. Portion de 8 pièces.",
      price: 6.00,
      preparationTime: 30,
      portions: 10,
      quantityLeft: 7,
      cuisineType: "Madagascar",
      allergens: ["gluten"],
      isVegetarian: true,
      avgRating: 4.8,
      totalReviews: 22,
    },
  });

  await prisma.dishPhoto.create({
    data: { dishId: dish11.id, url: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600", isPrimary: true, order: 0 },
  });

  const dish12 = await prisma.dish.create({
    data: {
      vendorId: vendor3.id,
      title: "Akoho Sy Voanio (Poulet Coco)",
      description: "Poulet mijoté dans une sauce crémeuse au lait de coco avec du gingembre frais, de l'ail et des épices malgaches. Servi avec du riz parfumé. Une douceur exotique inoubliable.",
      price: 14.50,
      preparationTime: 55,
      portions: 6,
      quantityLeft: 0,
      isSoldOut: true,
      cuisineType: "Madagascar",
      allergens: [],
      isHalal: true,
      avgRating: 4.9,
      totalReviews: 18,
    },
  });

  await prisma.dishPhoto.create({
    data: { dishId: dish12.id, url: "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=600", isPrimary: true, order: 0 },
  });

  // ==================== COMMANDE DE TEST ====================

  const testOrder = await prisma.order.create({
    data: {
      orderNumber: 'SF-2024-001',
      userId: clientUser.id,
      vendorId: vendor1.id,
      status: OrderStatus.DELIVERED,
      deliveryMode: DeliveryMode.DELIVERY,
      deliveryAddress: '12 Rue de la Paix, 75002 Paris',
      subtotal: 24.00,
      deliveryFee: 3.00,
      total: 27.00,
      paymentMethod: PaymentMethod.CASH_ON_DELIVERY,
      items: {
        create: [
          { dishId: dish1.id, quantity: 1, unitPrice: 12.50, total: 12.50 },
          { dishId: dish3.id, quantity: 2, unitPrice: 5.50, total: 11.00 },
        ],
      },
    },
  });

  // ==================== AVIS ====================

  await prisma.review.createMany({
    data: [
      {
        userId: clientUser.id,
        dishId: dish1.id,
        orderId: testOrder.id,
        rating: 5,
        comment: "Le meilleur moambé que j'ai jamais mangé ! Comme à Brazzaville !",
      },
      {
        userId: clientUser.id,
        dishId: dish3.id,
        orderId: testOrder.id,
        rating: 5,
        comment: "Parfaitement croustillants et bien sucrés. Reviens vite !",
      },
    ],
  });

  // ==================== CRÉNEAUX HORAIRES ====================

  const timeSlots = [];
  for (const vendor of [vendor1, vendor2, vendor3]) {
    for (let day = 1; day <= 6; day++) {
      timeSlots.push(
        { vendorId: vendor.id, dayOfWeek: day, startTime: '11:30', endTime: '14:30', isActive: true },
        { vendorId: vendor.id, dayOfWeek: day, startTime: '18:00', endTime: '21:00', isActive: true },
      );
    }
  }
  await prisma.timeSlot.createMany({ data: timeSlots });

  console.log('✅ Seed terminé avec succès !');
  console.log('\n📋 Comptes de test :');
  console.log('  Admin   : admin@streetfood.com     / Admin1234!');
  console.log('  Client  : client@streetfood.com    / Client1234!');
  console.log('  Vendeuse: celestine@streetfood.com / Vendor1234!');
  console.log('  Vendeuse: adjoa@streetfood.com     / Vendor1234!');
  console.log('  Vendeuse: nirina@streetfood.com    / Vendor1234!');
}

main()
  .catch((e) => {
    console.error('❌ Erreur seed :', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
