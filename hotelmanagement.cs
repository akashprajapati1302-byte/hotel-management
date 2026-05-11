using System;

namespace metrohotel
{
    class Program
    {
        public static void Main(string[] args)
        {
            int choice;
            int price = 0;

            Console.Write("Enter Customer Name: ");
            string name = Console.ReadLine();

            Console.Write("enter customer contact number:");
            double contact = 7016122447; 

            Console.Write("enter customer age: ");
            int age = Convert.ToInt32(Console.ReadLine());

            Console.WriteLine("WELCOME TO HOTEL METRO MALPUR");

            bool isBooking = true;
            int grandTotal = 0;

            // Array to track available rooms
            bool[] roomsAvailable = new bool[21];
            for(int i = 1; i <= 20; i++) roomsAvailable[i] = true;

            while(isBooking)
            {
                Console.WriteLine("\n==============================");
                Console.WriteLine("1) ____BOOK A ROOM____");
                Console.WriteLine("2) ____ banquet hall___");
                Console.WriteLine("3)_____lunch____");
                Console.WriteLine("4)_____dinner___");
                Console.WriteLine("5)____Checkout & Print Final Bill____");
                Console.WriteLine("==============================");

                Console.Write("enter your choice: ");
                choice = Convert.ToInt32(Console.ReadLine());

                switch (choice)
                {
                    case 1:
                        Console.WriteLine("\n you selected BOOK A ROOM ");
                        
                        // Show available rooms
                        Console.WriteLine("\n--- Available Rooms ---");
                        for(int i = 1; i <= 20; i++) 
                        {
                            if(roomsAvailable[i]) Console.Write("[" + i + "] ");
                        }
                        Console.WriteLine("\n-----------------------");
                        
                        Console.Write("\nEnter the Room Number you want to book: ");
                        int selectedRoomNum = Convert.ToInt32(Console.ReadLine());
                        
                        if (selectedRoomNum < 1 || selectedRoomNum > 20 || !roomsAvailable[selectedRoomNum]) 
                        {
                            Console.WriteLine("Sorry, that room is not available or invalid.");
                            break;
                        }

                        // Mark as booked
                        roomsAvailable[selectedRoomNum] = false;
                        Console.WriteLine("\nRoom " + selectedRoomNum + " successfully reserved for you!");

                        Console.WriteLine("\n1) single room ");
                        Console.WriteLine("2) double room ");
                        Console.WriteLine("3) triple room");
                        Console.WriteLine("4) deluxe room");
                        
                        Console.WriteLine(" enter a choice ");
                        int roomchoice = Convert.ToInt32(Console.ReadLine());

                        Console.Write("Enter number of days: ");
                        int days = Convert.ToInt32(Console.ReadLine());

                        price = 0;

                        switch(roomchoice)
                        {
                            case 1:
                                price = 1500;
                                Console.WriteLine("you select single room");  
                                Console.WriteLine(" provide facility");
                                Console.WriteLine("1) single bad ");
                                Console.WriteLine("2)Ensuite Bathroom");
                                Console.WriteLine("3)Wardrobe/Closet");
                                Console.WriteLine("4)Desk & Chair");
                                Console.WriteLine("5)Wi-Fi Access");
                                Console.WriteLine("other facility");
                                break;
                            case 2:
                                price = 2200;
                                Console.WriteLine("you selected double room");
                                Console.WriteLine(" provide facility");
                                Console.WriteLine("1) double  bad ");
                                Console.WriteLine("2)Ensuite Bathroom");
                                Console.WriteLine("3)Wardrobe/Closet");
                                Console.WriteLine("4)Desk & Chair");
                                Console.WriteLine("5)Wi-Fi Access");
                                Console.WriteLine("6)Convenience Items");
                                Console.WriteLine("other facility");
                                break;
                            case 3:
                                price = 2800;
                                Console.WriteLine("you selected triple room");
                                Console.WriteLine(" provide facility");
                                Console.WriteLine("1) triple  bad ");
                                Console.WriteLine("2)Ensuite Bathroom");
                                Console.WriteLine("3)Wardrobe/Closet");
                                Console.WriteLine("4)Desk & Chair");
                                Console.WriteLine("5)Wi-Fi Access");
                                Console.WriteLine("6)Convenience Items");
                                Console.WriteLine("other facility");
                                Console.WriteLine("7) flat-screen TVs");
                                Console.WriteLine("8) mini-fridges");
                                break;
                            case 4:
                                price = 3500;
                                Console.WriteLine("you selected deluxe room");
                                Console.WriteLine(" provide facility");
                                Console.WriteLine("1) deluxe  bad ");
                                Console.WriteLine("2)Ensuite Bathroom");
                                Console.WriteLine("3)Wardrobe/Closet");
                                Console.WriteLine("4)Desk & Chair");
                                Console.WriteLine("5)Wi-Fi Access");
                                Console.WriteLine("6)Convenience Items");
                                Console.WriteLine("other facility");
                                Console.WriteLine("7) flat-screen TVs");
                                Console.WriteLine("8) mini-fridges");
                                Console.WriteLine("9) 24/7 Room Service");
                                break;
                            default:
                                Console.WriteLine("invalid room choice");
                                break;
                        }

                        if(roomchoice >= 1 && roomchoice <= 4)
                        {
                            Console.WriteLine("\nSelect Room Type:");
                            Console.WriteLine("1) AC (+1000)");
                            Console.WriteLine("2) Non-AC (+0)");
                            Console.Write("Enter choice: ");

                            int acChoice = Convert.ToInt32(Console.ReadLine());

                            if (acChoice == 1)
                            {
                                Console.WriteLine("AC Room Selected");
                                price += 1000;
                            }
                            else if (acChoice == 2)
                            {
                                Console.WriteLine("Non-AC Room Selected");
                            }
                            else
                            {
                                Console.WriteLine("Invalid choice");
                            }

                            Console.WriteLine("\nFood Menu:");
                            Console.WriteLine("1) Dinner (500)");
                            Console.WriteLine("2) Lunch (400)");
                            Console.WriteLine("3) Lunch and Dinner (800)");
                            Console.WriteLine("4) no food");
                            Console.Write("Enter food choice: ");

                            int foodchoice = Convert.ToInt32(Console.ReadLine());

                            switch(foodchoice)
                            {
                                case 1:
                                    Console.WriteLine(" you select a dinner");
                                    price += 500;
                                    break;
                                case 2:
                                    Console.WriteLine("you select a lunch");
                                    price += 400;
                                    break;
                                case 3:
                                    Console.WriteLine("you select a lunch and dinner");
                                    price += 800;
                                    break;
                                case 4:
                                    Console.WriteLine("you select no food");
                                    break;
                                default:
                                    Console.WriteLine("No food selected");
                                    break;
                            }

                            int totalprice = price * days;
                            grandTotal += totalprice;
                            Console.WriteLine("\n===== PARTIAL BILL =====");
                            Console.WriteLine("Room Number booked: " + selectedRoomNum);
                            Console.WriteLine("Total Amount for this Room: " + totalprice);
                        }
                        break;

                    case 2:
                        Console.WriteLine("\n you selected banquet hall");
                        Console.WriteLine(" ______ event hall _____");
                        Console.WriteLine("(1) wedding");
                        Console.WriteLine("(2) birthday party");
                        Console.WriteLine("(3) corporate event");
                        Console.WriteLine("(4) anniversary celebration");
                        Console.WriteLine("(5) baby shower");
                        Console.WriteLine("(6) other event");

                        Console.WriteLine("enter your choice:");
                        int eventchoice = Convert.ToInt32(Console.ReadLine());
                        
                        price = 0;
                        int persons = 0;
                        int cakecost = 0;
                        int dinnerCost = 0;
                        
                        switch (eventchoice)
                        {
                            case 1:
                                price = 15000; 
                                Console.WriteLine("you select wedding");
                                Console.WriteLine("provide facility");
                                Console.WriteLine("1) spacious event hall");
                                Console.WriteLine("2) elegant decor");
                                Console.WriteLine("3) staff support");
                                Console.WriteLine("4) catering services");
                                Console.WriteLine("5) audio-visual equipment");
                                Console.WriteLine("6) parking facilities");
                                break;
                            case 2:
                                price = 12000;
                                Console.WriteLine("you select birthday party");
                                Console.WriteLine("provide facility");
                                Console.WriteLine("1) spacious event hall");
                                Console.WriteLine("2) elegant decor");
                                Console.WriteLine("3) staff support");
                                Console.WriteLine("4) catering services");
                                Console.WriteLine("5) audio-visual equipment");
                                Console.WriteLine("6) parking facilities");
                                break;
                            case 3:
                                price = 10000;
                                Console.WriteLine("you select corporate event");  
                                Console.WriteLine("provide facility");
                                Console.WriteLine("1) spacious event hall");
                                Console.WriteLine("2) elegant decor");
                                Console.WriteLine("3) staff support");
                                Console.WriteLine("4) catering services");
                                Console.WriteLine("5) audio-visual equipment");
                                Console.WriteLine("6) parking facilities");
                                break;
                            case 4:
                                price = 17000;
                                Console.WriteLine("you select anniversary celebration");  
                                Console.WriteLine("provide facility");  
                                Console.WriteLine("1) spacious event hall");
                                Console.WriteLine("2) elegant decor");
                                Console.WriteLine("3) staff support");
                                Console.WriteLine("4) catering services");
                                Console.WriteLine("5) audio-visual equipment");
                                Console.WriteLine("6) parking facilities");
                                break;
                            case 5:
                                price = 8000;
                                Console.WriteLine("you select baby shower");  
                                Console.WriteLine("provide facility");
                                Console.WriteLine("1) spacious event hall");
                                Console.WriteLine("2) elegant decor");
                                Console.WriteLine("3) staff support");
                                Console.WriteLine("4) catering services");
                                Console.WriteLine("5) audio-visual equipment");
                                Console.WriteLine("6) parking facilities");
                                break;
                            case 6:
                                price = 25000;
                                Console.WriteLine("you select other event");  
                                Console.WriteLine("provide facility");
                                Console.WriteLine("1) spacious event hall");
                                Console.WriteLine("2) elegant decor");
                                Console.WriteLine("3) staff support");
                                Console.WriteLine("4) catering services");    
                                Console.WriteLine("5) audio-visual equipment");
                                Console.WriteLine("6) parking facilities");
                                break;
                            default:
                                Console.WriteLine("Invalid choice");
                                break;
                        }

                        if(eventchoice >= 1 && eventchoice <= 6)
                        {
                            if(eventchoice == 2 || eventchoice == 4 || eventchoice == 5)
                            {
                                Console.WriteLine("\nDo you want Cake?");
                                Console.WriteLine("1) Yes");
                                Console.WriteLine("2) No");

                                Console.Write("Enter choice: ");
                                int cakeChoice = Convert.ToInt32(Console.ReadLine());

                                if (cakeChoice == 1)
                                {
                                    Console.Write("Enter cake weight(in gram): ");
                                    int cakegram = Convert.ToInt32(Console.ReadLine());
                                    Console.WriteLine("Cake Added: " + cakegram);
                                    int priceperkg = 500;
                                    cakecost = (cakegram * priceperkg) / 1000;
                                    Console.WriteLine("cake cost: " + cakecost);
                                }
                                else if (cakeChoice == 2)
                                {
                                    Console.WriteLine("No Cake Selected");
                                }
                                else
                                {
                                    Console.WriteLine("Invalid choice");
                                }
                            }

                            Console.Write("\nEnter number of persons: ");
                            persons = Convert.ToInt32(Console.ReadLine());

                            Console.WriteLine("\nDINNER OPTION:");
                            Console.WriteLine("1) Veg Dinner (500 per person)");
                            Console.WriteLine("2) Non-Veg Dinner (700 per person)");
                            Console.WriteLine("3) No Dinner");    

                            Console.Write("Enter dinner choice: ");
                            int dinnerChoice = Convert.ToInt32(Console.ReadLine());
                            
                            if (dinnerChoice == 1)
                            {
                                Console.WriteLine("Veg Dinner Selected");
                                dinnerCost = 500 * persons;
                            }
                            else if (dinnerChoice == 2)
                            {
                                Console.WriteLine("Non-Veg Dinner Selected");
                                dinnerCost = 700 * persons;
                            }
                            else if (dinnerChoice == 3)
                            {
                                Console.WriteLine("No Dinner Selected");
                            }
                            else
                            {
                                Console.WriteLine("Invalid choice");
                            }

                            int total = price + dinnerCost + cakecost;
                            grandTotal += total;

                            Console.WriteLine("\n===== PARTIAL BANQUET BILL =====");
                            Console.WriteLine("Hall Price: " + price);
                            Console.WriteLine("Dinner Cost: " + dinnerCost);
                            Console.WriteLine("Cake Cost: " + cakecost); 
                            Console.WriteLine("Total Amount for Banquet: " + total);
                        }
                        break;

                    case 3:
                        Console.WriteLine("you select lunch");
                        Console.WriteLine("1) gujrati thali");
                        Console.WriteLine("2) south indian thali");
                        Console.WriteLine("3) punjabi thali");
                        Console.WriteLine("4) chinese thali");
                        Console.WriteLine("5) italian thali");
                        Console.WriteLine("6) other thali");

                        Console.Write("Enter lunch choice: ");
                        int lunchChoice2 = Convert.ToInt32(Console.ReadLine());
                        price = 0;
                        switch (lunchChoice2)
                        {
                            case 1:
                                Console.WriteLine("gujrati thali selected");
                                price = 250;
                                break;
                            case 2:
                                Console.WriteLine("south indian thali selected");
                                price = 300;  
                                break;
                            case 3:
                                Console.WriteLine("punjabi thali selected");
                                price = 350;
                                break;
                            case 4:
                                Console.WriteLine("chinese thali selected");
                                price = 400;
                                break;
                            case 5:
                                Console.WriteLine("italian thali selected");
                                price = 450;
                                break;
                            case 6:
                                Console.WriteLine("other thali selected");
                                price = 500;
                                break;
                            default:
                                Console.WriteLine("Invalid Choice");
                                break;
                        } 
                        if(price > 0){
                            grandTotal += price;
                            Console.WriteLine("\n===== PARTIAL LUNCH BILL =====");
                            Console.WriteLine("Total Amount for Lunch: " + price);    
                        }
                        break;

                    case 4:
                        Console.WriteLine("you select dinner");
                        Console.WriteLine("1) gujrati thali");
                        Console.WriteLine("2) south indian thali");
                        Console.WriteLine("3) punjabi thali");
                        Console.WriteLine("4) chinese thali");
                        Console.WriteLine("5) italian thali");
                        Console.WriteLine("6) other thali");

                        Console.Write("Enter dinner choice: ");
                        int dinnerChoice3 = Convert.ToInt32(Console.ReadLine());
                        price = 0;
                        switch (dinnerChoice3)
                        {
                            case 1:
                                Console.WriteLine("gujrati thaliselected");
                                price = 250;
                                break;
                            case 2:
                                Console.WriteLine("south indian thali selected");
                                price = 300;  
                                break;
                            case 3:
                                Console.WriteLine("punjabi thali selected");
                                price = 350;
                                break;
                            case 4:
                                Console.WriteLine("chinese thali selected");
                                price = 400;
                                break;
                            case 5:
                                Console.WriteLine("italian thali selected");
                                price = 450;
                                break;
                            case 6:
                                Console.WriteLine("other thali selected");
                                price = 500;
                                break;
                            default:
                                Console.WriteLine("Invalid Choice");
                                break;
                        } 
                        if(price > 0){
                            grandTotal += price;
                            Console.WriteLine("\n===== PARTIAL DINNER BILL =====");
                            Console.WriteLine("Total Amount for Dinner: " + price);    
                        }
                        break;

                    case 5:
                        Console.WriteLine("\nSelect Payment Method:");
                        Console.WriteLine("1) Online");
                        Console.WriteLine("2) Offline (Cash)");
                        Console.Write("Enter your choice: ");
                        string paymentMethod = "Not Selected";
                        try 
                        {
                            int paymentChoice = Convert.ToInt32(Console.ReadLine());
                            if (paymentChoice == 1) paymentMethod = "Online";
                            else if (paymentChoice == 2) paymentMethod = "Offline";
                            else {
                                Console.WriteLine("Invalid choice. Defaulting to Offline.");
                                paymentMethod = "Offline";
                            }
                        }
                        catch
                        {
                            Console.WriteLine("Invalid input. Defaulting to Offline.");
                            paymentMethod = "Offline";
                        }

                        Console.WriteLine("\n==============================");
                        Console.WriteLine("===== FINAL GRAND BILL =====");
                        Console.WriteLine("Customer Name: " + name);
                        Console.WriteLine("Contact Number: " + contact);
                        Console.WriteLine("Age: " + age);
                        Console.WriteLine("Payment Method: " + paymentMethod);
                        Console.WriteLine("------------------------------");
                        Console.WriteLine("GRAND TOTAL TO PAY: Rs. " + grandTotal);
                        Console.WriteLine("------------------------------");
                        Console.WriteLine("Thank you for choosing Hotel Metro Malpur!");
                        Console.WriteLine("==============================\n");
                        isBooking = false; // This exits the loop
                        break;

                    default:
                        Console.WriteLine("invalid choice");
                        break; 
                }
            }
        }
    }
}
