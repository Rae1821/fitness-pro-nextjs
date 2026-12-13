import { FaDumbbell } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";
import { formatSets, getSets } from "@/utils/sets";

const WorkoutCard = ({ post, handleEdit, handleDelete }) => {
  const formattedDate = new Date(post.date).toLocaleDateString();


  return (
    <div>
      <Collapsible className='mx-auto mb-4 w-full max-w-xl sm:max-w-2xl md:max-w-3xl lg:max-w-4xl'>
        <Card className='w-full items-center border-none bg-teal-900/30 pt-2'>
          <CollapsibleTrigger className='group w-full'>
            <CardHeader className='w-full'>
              <div className='grid grid-cols-[50px_auto_auto_auto] items-center lg:grid-cols-[100px_250px_250px_200px]'>
                <div className='w-8'>
                  <p className='rounded bg-teal-600 p-2'>
                    <FaDumbbell className='text-slate-200' />
                  </p>
                </div>
                <div className='flex items-center justify-start'>
                  <p className='flex flex-col text-left text-xs font-semibold tracking-wide text-slate-200 md:text-base lg:text-xl'>
                    {post.workoutName}
                    <span className='text-xs font-normal text-teal-400 md:text-sm lg:text-lg'>
                      Focus
                    </span>
                  </p>
                </div>
                <div>
                  <p className='flex flex-col text-left text-sm font-semibold text-slate-200 md:text-base lg:text-xl'>
                    {formattedDate}
                    <span className='text-xs font-normal text-teal-400 md:text-sm lg:text-lg'>
                      Date
                    </span>
                  </p>
                </div>
                <div className='flex items-center justify-between'>
                  <p className='flex flex-col text-left text-sm font-semibold text-slate-200 md:text-base lg:text-xl'>
                    {post.duration} min.
                    <span className='text-xs font-normal text-teal-400 md:text-sm lg:text-lg'>
                      Duration
                    </span>
                  </p>
                  <ChevronDown className='size-4 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180' />
                </div>
              </div>
            </CardHeader>
          </CollapsibleTrigger>

          <CollapsibleContent>
            <CardContent className='rounded-b-md md:px-4'>
              <ul className='space-y-2'>
                {(post.exerciseObj || []).map((exer, index) => (
                  <li
                    key={index}
                    className='flex flex-col border-b border-teal-800 pb-2 text-left last:border-0'
                  >
                    <span className='text-sm font-semibold text-slate-200 md:text-base'>
                      {exer.exercise}
                    </span>
                    <span className='text-sm text-teal-400'>
                      {formatSets(getSets(exer)) || "—"}
                    </span>
                  </li>
                ))}
              </ul>

              <div className='mt-5 flex cursor-pointer items-center justify-center gap-4 pt-3 text-sm md:justify-end'>
                <Button size='sm' onClick={handleEdit}>
                  Edit
                </Button>
                <Button variant='ghost' size='sm' onClick={handleDelete}>
                  Delete
                </Button>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </div>
  );
};

export default WorkoutCard;
