import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CustomSwitch } from "../../atoms";
import { HomeFormFooter, SelectAutoComplete } from "../../molecules";
import availableGames from "../../../../public/availableGames.json";
import { cn } from "../../../utils/cn";

type homeFormData = z.infer<typeof homeFormSchema>;

const homeFormSchema = z
  .object({
    name: z
      .string()
      .min(5, "Minimo de 5 caracteres")
      .max(20, "O nome pode conter no máximo 20 caracteres"),
    game: z.string().optional(),
    roomCode: z.string().optional(),
    joinRoom: z.boolean(),
  })
  .refine(
    ({ joinRoom, roomCode }) => {
      if (joinRoom && roomCode === "") return false;
      return true;
    },
    {
      message: "Código da sala é obrigatório",
      path: ["roomCode"],
    },
  )
  .refine(
    ({ joinRoom, game }) => {
      if (joinRoom && game === "") return true;
      if (game === "") return false;
      return true;
    },
    { message: "Selecione um jogo", path: ["game"] },
  );

const inputClass =
  "bg-input-bg rounded-md text-white w-full py-[10px] px-[20px] border border-pink text-[13.3333px]";

export const HomeForm = () => {
  const {
    register,
    handleSubmit,
    setValue,
    resetField,
    clearErrors,
    getValues,
    formState: { errors },
  } = useForm<homeFormData>({
    resolver: zodResolver(homeFormSchema),
    mode: "onBlur",
    defaultValues: {
      game: "",
      name: "",
      roomCode: "",
      joinRoom: false,
    },
  });

  const watchJoinRoom = getValues("joinRoom");

  const isJoinDisabled = !watchJoinRoom;
  const isSelectGameDisabled = watchJoinRoom;
  const { onChange: onChangeSwitch, ...registerJoinRoom } =
    register("joinRoom");

  const handleSwitchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChangeSwitch(event);
    clearErrors(["game", "roomCode"]);
    if (event.target.checked) {
      resetField("game");
      return;
    }
    resetField("roomCode");
  };

  const onSubmit = (data: homeFormData) => {
    const result = homeFormSchema.safeParse(data);
    if (!result.success) return;
  };

  return (
    <form
      className="w-[550px] max-w-full"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="flex flex-col gap-[30px] py-[32px] px-[28px] border-2 border-pink bg-bg rounded-md">
        <div className="flex flex-col text-white gap-[10px]">
          <label htmlFor="name">Nome:</label>
          <input
            id="name"
            type="text"
            className={inputClass}
            {...register("name")}
          />
          {errors.name && (
            <span className="text-xs">{errors.name.message}</span>
          )}
        </div>
        <div
          className={cn(
            "flex flex-col text-white gap-[10px]",
            isSelectGameDisabled && "opacity-20",
          )}
        >
          <label htmlFor="game">Quero um duo para:</label>
          <SelectAutoComplete
            id="game"
            {...register("game")}
            items={availableGames}
            disabled={isSelectGameDisabled}
            onValidate={() => {
              clearErrors("game");
            }}
            onSelectItem={(newValue) => {
              setValue("game", newValue);
            }}
          />
          {errors.game && (
            <span className="text-xs">{errors.game.message}</span>
          )}
        </div>

        <div
          className={cn(
            "flex flex-col text-white gap-[10px]",
            isJoinDisabled && "opacity-20",
          )}
        >
          <label htmlFor="roomCode">Código da sala</label>
          <input
            id="roomCode"
            type="text"
            className={inputClass}
            disabled={isJoinDisabled}
            {...register("roomCode")}
          />
          {errors.roomCode && (
            <span className="text-xs">{errors.roomCode.message}</span>
          )}
        </div>

        <div className="flex items-center gap-[10px] [&_span]:opacity-80">
          <CustomSwitch
            aria-label="Criar sala ou entrar na sala"
            onChange={handleSwitchChange}
            {...registerJoinRoom}
          />
          <span className="text-white text-[0.8rem]">
            Criar sala / entrar na sala
          </span>
        </div>
      </div>
      <HomeFormFooter
        disabled={Object.keys(errors).length > 0}
        isJoinRoom={watchJoinRoom}
      />
    </form>
  );
};
